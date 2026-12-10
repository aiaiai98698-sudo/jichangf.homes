#!/usr/bin/env node
/**
 * 技术 SEO、Schema、FAQPage 逐字一致性、内链与双索引态校验
 */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

const distDir = path.resolve('docs/.vitepress/dist');

function walkHtml(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['pagefind', 'assets'].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, list);
    else if (entry.name.endsWith('.html')) list.push(full);
  }
  return list;
}

function checkDist(targetDir, expectedIndexable) {
  const htmlFiles = walkHtml(targetDir);
  assert.ok(htmlFiles.length >= 60, `预期至少 60 份 HTML 页面，实际为 ${htmlFiles.length}`);

  const robotsTxt = fs.readFileSync(path.join(targetDir, 'robots.txt'), 'utf8');
  const sitemapXml = fs.readFileSync(path.join(targetDir, 'sitemap.xml'), 'utf8');
  const rssXml = fs.readFileSync(path.join(targetDir, 'rss.xml'), 'utf8');

  assert.ok(rssXml.includes('<rss version="2.0">'), 'rss.xml 格式无效');
  assert.ok(fs.existsSync(path.join(targetDir, 'pagefind/pagefind.js')), '缺少 Pagefind 索引文件');

  if (expectedIndexable) {
    assert.ok(robotsTxt.includes('Allow: /') && robotsTxt.includes('https://jichangf.homes/sitemap.xml'), '生产态 robots.txt 必须允许索引并声明 Sitemap');
    assert.ok(sitemapXml.includes('https://jichangf.homes/brands/guangsuyun/'), '生产态 Sitemap 必须包含规范页面');
    assert.ok(!sitemapXml.includes('/404'), '生产态 Sitemap 严禁包含 404');
    assert.ok(!sitemapXml.includes('/search/'), '生产态 Sitemap 严禁包含 /search/ 功能搜索页');
  } else {
    assert.ok(robotsTxt.includes('Disallow: /'), '开发态 robots.txt 必须禁止抓取');
    assert.ok(!sitemapXml.includes('<loc>'), '开发态 Sitemap 严禁混入 noindex 页面');
  }

  const brokenLinks = [];
  const faqMismatches = [];

  for (const hf of htmlFiles) {
    const rel = path.relative(targetDir, hf);
    const html = fs.readFileSync(hf, 'utf8');

    // Title & Description & H1 & OG Image
    const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
    assert.ok(titleMatch, `${rel} 缺少 Title`);
    if (rel === 'index.html') {
      assert.ok(!titleMatch[1].includes('｜机场翻｜机场翻'), `首页 Title 不可重复品牌后缀: ${titleMatch[1]}`);
    }
    if (rel !== '404.html') {
      assert.ok(/<meta\s+name="description"\s+content="[^"]+"/i.test(html), `${rel} 缺少 Meta Description`);
      assert.ok(/<link\s+rel="canonical"\s+href="https:\/\/jichangf\.homes\/[^"]*"/i.test(html), `${rel} 缺少规范 Canonical`);
      const h1Matches = [...html.matchAll(/<h1\b[^>]*>/gi)];
      assert.equal(h1Matches.length, 1, `${rel} 必须且仅有一个 H1`);

      const ogImgMatch =
        html.match(/<meta[^>]*property="og:image"[^>]*content="https:\/\/jichangf\.homes([^"]+)"/i) ||
        html.match(/<meta[^>]*content="https:\/\/jichangf\.homes([^"]+)"[^>]*property="og:image"/i);
      assert.ok(ogImgMatch, `${rel} 缺少 og:image meta`);
      const ogFilePath = path.join(targetDir, ogImgMatch[1].replace(/^\/+/, ''));
      assert.ok(fs.existsSync(ogFilePath) && fs.statSync(ogFilePath).isFile(), `${rel} 引用的 og:image 文件不存在: ${ogImgMatch[1]}`);

      assert.ok(/<meta[^>]*name="twitter:title"/i.test(html), `${rel} 缺少 twitter:title`);
      assert.ok(/<meta[^>]*name="twitter:description"/i.test(html), `${rel} 缺少 twitter:description`);
      assert.ok(/<meta[^>]*name="twitter:image"/i.test(html), `${rel} 缺少 twitter:image`);

      const isFunctionalNoindex = rel === 'search/index.html';
      const robotsMeta = html.match(/<meta\s+name="robots"\s+content="([^"]+)"/i)?.[1] || '';
      const expectedRobots = expectedIndexable && !isFunctionalNoindex ? 'index,follow' : 'noindex,nofollow';
      assert.equal(robotsMeta, expectedRobots, `${rel} robots meta 不符合预期`);
    } else {
      assert.ok(/<meta\s+name="robots"\s+content="noindex,nofollow"/i.test(html), '404.html 必须恒为 noindex,nofollow');
    }

    // JSON-LD & FAQPage verbatim sync check
    const ldMatch = html.match(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i);
    assert.ok(ldMatch, `${rel} 缺少 JSON-LD`);
    const ld = JSON.parse(ldMatch[1]);
    const graph = ld['@graph'] || [];
    assert.ok(!JSON.stringify(ld).includes('AggregateRating'), `${rel} 严禁虚构 AggregateRating`);

    const bcNode = graph.find((n) => n['@type'] === 'BreadcrumbList');
    if (bcNode?.itemListElement) {
      const items = bcNode.itemListElement;
      for (let i = 0; i < items.length - 1; i++) {
        assert.ok(!/^[a-z0-9-]+$/i.test(String(items[i].name || '')), `${rel} BreadcrumbList 中间层含未中文化英文段名: ${items[i].name}`);
      }
    }

    const faqNode = graph.find((n) => n['@type'] === 'FAQPage');
    if (faqNode) {
      const mainHtml = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i)?.[1] || '';
      const visibleH3s = [...mainHtml.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/gi)].map((m) =>
        m[1].replace(/<[^>]+>/g, '').replace(/\u200B/g, '').replace(/\s+#\s*$/, '').trim()
      );
      for (const qItem of faqNode.mainEntity || []) {
        if (!visibleH3s.includes(qItem.name.trim())) {
          faqMismatches.push({ page: rel, question: qItem.name, visibleH3s });
        }
      }
    }

    // Check internal links resolve to built files
    for (const m of html.matchAll(/<a\b[^>]*href="(\/[^"#?]*)/gi)) {
      const targetPath = m[1];
      const cleaned = targetPath.replace(/^\//, '').replace(/\/$/, '');
      const candidates = [
        path.join(targetDir, cleaned),
        path.join(targetDir, cleaned + '.html'),
        path.join(targetDir, cleaned, 'index.html'),
      ];
      if (!candidates.some((c) => fs.existsSync(c) && fs.statSync(c).isFile())) {
        brokenLinks.push({ from: rel, href: targetPath });
      }
    }
  }

  assert.equal(faqMismatches.length, 0, `FAQPage 与可见 <h3> 存在错位: ${JSON.stringify(faqMismatches)}`);
  assert.equal(brokenLinks.length, 0, `发现站内死链: ${JSON.stringify(brokenLinks.slice(0, 10))}`);

  // 校验生产 Sitemap 内每条 URL 真实存在于构建产物中（排除 404.html 与 /search/）
  if (expectedIndexable) {
    const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    assert.equal(locs.length, htmlFiles.length - 2, '生产 Sitemap URL 数量应覆盖全部非 404/search 规范页');
    const lastmods = [...sitemapXml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
    assert.equal(lastmods.length, locs.length, '每条 Sitemap URL 必须具有 lastmod');
  }
  return htmlFiles.length;
}

// 1. 核验开发期构建产物（indexable: false）
const devCount = checkDist(distDir, false);

// 2. 在隔离临时目录校验生产候选构建（SITE_INDEXABLE=true）
const tmpProdDir = path.resolve('tmp-prod-dist');
fs.rmSync(tmpProdDir, { recursive: true, force: true });
try {
  const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  execFileSync(npxCmd, ['vitepress', 'build', 'docs'], {
    env: { ...process.env, SITE_INDEXABLE: 'true', VP_OUT_DIR: '../tmp-prod-dist' },
    stdio: 'pipe',
  });
  execFileSync('node', ['scripts/postbuild.mjs', '--dist', tmpProdDir], {
    env: { ...process.env, SITE_INDEXABLE: 'true' },
    stdio: 'pipe',
  });
  checkDist(tmpProdDir, true);
} finally {
  fs.rmSync(tmpProdDir, { recursive: true, force: true });
}

console.log(`audit:seo PASSED — 开发态(${devCount} 页, noindex) 与生产候选隔离构建(index,follow + 完整 Sitemap + 0 FAQ 错位 + 0 死链) 全部通过。`);
