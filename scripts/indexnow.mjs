#!/usr/bin/env node
/**
 * 机场翻 JichangF — IndexNow 增量通知工具（默认严格 --dry-run，绝不自动发出外网请求）
 *
 * 用法：
 *   node scripts/indexnow.mjs --dry-run                    # 预览模式（默认）
 *   node scripts/indexnow.mjs --urls /,/recommend/         # 指定增量变更路径预览
 *   node scripts/indexnow.mjs --dist /path/to/prod-dist    # 从指定构建产物 sitemap.xml 读取
 *   node scripts/indexnow.mjs --submit --urls /brands/x/   # 正式上线授权且配置 INDEXNOW_KEY 后提交
 */
import fs from 'node:fs';
import path from 'node:path';

const HOST = 'jichangf.homes';
const ORIGIN = `https://${HOST}`;
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';
const REPORT_LOG_PATH = path.resolve('reports/indexnow-last-run.json');

const args = process.argv.slice(2);
const isSubmit = args.includes('--submit');
let distDir = path.resolve('docs/.vitepress/dist');
let urlsArg = '';

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--dist' && args[i + 1]) {
    distDir = path.resolve(args[i + 1]);
    i++;
  } else if (args[i] === '--urls' && args[i + 1]) {
    urlsArg = args[i + 1];
    i++;
  }
}

function normalizeCandidateUrl(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed.startsWith(ORIGIN) ? trimmed : null;
  }
  let p = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  if (p !== '/' && !p.endsWith('/') && !path.extname(p)) p += '/';
  return `${ORIGIN}${p}`;
}

function writeSanitizedLog(payload) {
  fs.mkdirSync(path.dirname(REPORT_LOG_PATH), { recursive: true });
  fs.writeFileSync(REPORT_LOG_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8');
}

async function submitBatchWithRetry(bodyObj, maxRetries = 2) {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const res = await fetch(INDEXNOW_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify(bodyObj),
      });
      const text = await res.text();
      if (res.ok || res.status === 202) {
        return { ok: true, status: res.status, message: text.slice(0, 200) };
      }
      if (res.status !== 429 && res.status < 500) {
        return { ok: false, status: res.status, message: text.slice(0, 200) };
      }
    } catch (err) {
      if (attempt === maxRetries) {
        return { ok: false, status: 0, message: String(err) };
      }
    }
    await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
  }
  return { ok: false, status: 0, message: 'Exceeded retries' };
}

async function main() {
  const sitemapPath = path.join(distDir, 'sitemap.xml');
  if (!fs.existsSync(sitemapPath)) {
    console.error('错误：未找到构建产物 sitemap.xml，请先完成构建。');
    process.exit(1);
  }

  const xml = fs.readFileSync(sitemapPath, 'utf8');
  const sitemapUrls = [...new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]))].filter(
    (u) => u.startsWith(ORIGIN) && !u.includes('/search/') && !u.includes('/404')
  );

  let targetUrls = sitemapUrls;
  if (urlsArg) {
    if (fs.existsSync(urlsArg) && fs.statSync(urlsArg).isFile()) {
      const lines = fs.readFileSync(urlsArg, 'utf8').split(/\r?\n/);
      targetUrls = [...new Set(lines.map(normalizeCandidateUrl).filter(Boolean))];
    } else {
      targetUrls = [...new Set(urlsArg.split(',').map(normalizeCandidateUrl).filter(Boolean))];
    }
  }

  const key = (process.env.INDEXNOW_KEY || '').trim();
  const keyLocation = (process.env.INDEXNOW_KEY_LOCATION || (key ? `${ORIGIN}/${key}.txt` : '')).trim();
  const mode = isSubmit ? 'submit' : 'dry-run';

  if (sitemapUrls.length === 0 && !urlsArg) {
    console.log(`[${mode}] 当前构建产物处于开发锁定状态（indexable=false），Sitemap 中无公开索引 URL，跳过推送。`);
    writeSanitizedLog({
      ranAt: new Date().toISOString(),
      mode,
      indexableState: false,
      host: HOST,
      urlCount: 0,
      submitted: false,
      reason: 'Development lock (sitemap has 0 indexable URLs)',
    });
    return;
  }

  if (!isSubmit) {
    console.log(`[dry-run] 已校验 ${targetUrls.length} 条规范 URL（归属 ${HOST}，未发送任何外网请求）：`);
    console.log(targetUrls.slice(0, 12).join('\n'));
    if (targetUrls.length > 12) console.log(`... 共 ${targetUrls.length} 条`);
    writeSanitizedLog({
      ranAt: new Date().toISOString(),
      mode: 'dry-run',
      host: HOST,
      keyConfigured: Boolean(key),
      urlCount: targetUrls.length,
      sampleUrls: targetUrls.slice(0, 10),
      submitted: false,
    });
    return;
  }

  if (!key) {
    console.error('拒绝提交：未配置 INDEXNOW_KEY，且需同时在生产站点部署 <KEY>.txt 公钥文件。');
    process.exit(1);
  }
  if (!keyLocation.startsWith(ORIGIN)) {
    console.error(`拒绝提交：keyLocation (${keyLocation}) 必须归属正式主域 ${ORIGIN}。`);
    process.exit(1);
  }
  if (targetUrls.length === 0) {
    console.log('[submit] 待提交有效 URL 队列为空，跳过。');
    return;
  }

  const batchResults = [];
  for (let i = 0; i < targetUrls.length; i += 100) {
    const chunk = targetUrls.slice(i, i + 100);
    const res = await submitBatchWithRetry({
      host: HOST,
      key,
      keyLocation,
      urlList: chunk,
    });
    batchResults.push({ count: chunk.length, ...res });
    if (i + 100 < targetUrls.length) await new Promise((r) => setTimeout(r, 500));
  }

  writeSanitizedLog({
    ranAt: new Date().toISOString(),
    mode: 'submit',
    host: HOST,
    keyConfigured: true,
    keyLocation,
    urlCount: targetUrls.length,
    submitted: batchResults.every((b) => b.ok),
    batches: batchResults,
  });

  if (!batchResults.every((b) => b.ok)) {
    console.error('IndexNow 提交存在失败批次，详情见 reports/indexnow-last-run.json');
    process.exit(1);
  }
  console.log(`[submit] 已向 IndexNow 推送 ${targetUrls.length} 条增量 URL（详情已记录于 reports/indexnow-last-run.json，不含私钥）。`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
