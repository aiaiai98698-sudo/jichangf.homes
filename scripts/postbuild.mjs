#!/usr/bin/env node
/**
 * VitePress 构建后工程处理：
 * 1. 调用 Pagefind（--force-language zh）生成全站中文全文检索索引
 * 2. 按 SITE_INDEXABLE 状态生成 robots.txt、sitemap.xml 与 rss.xml
 * 支持 --dist <目录> 用于隔离验证生产候选构建
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
let distDir = path.resolve('docs/.vitepress/dist');
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--dist' && args[i + 1]) {
    distDir = path.resolve(args[i + 1]);
    i++;
  }
}

const DOMAIN = 'https://jichangf.homes';
const INDEXABLE = process.env.SITE_INDEXABLE !== 'false' && process.env.INDEXABLE !== 'false';

function walkHtml(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'pagefind' || entry.name === 'assets') continue;
      walkHtml(full, list);
    } else if (entry.name.endsWith('.html')) {
      list.push(full);
    }
  }
  return list;
}

function escapeXml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function extractPageMeta(html, relPath) {
  const is404 = relPath === '404.html';
  const hasNoindex = /<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html);
  const canonMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);

  let dateModified = '2026-12-10';
  const ldMatch = html.match(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i);
  if (ldMatch) {
    try {
      const parsed = JSON.parse(ldMatch[1]);
      const graph = Array.isArray(parsed['@graph']) ? parsed['@graph'] : [];
      const primary = graph.find((n) => n.dateModified);
      if (primary?.dateModified) {
        const dm = String(primary.dateModified).match(/^(\d{4}-\d{2}-\d{2})/);
        if (dm) dateModified = dm[1];
      }
    } catch {}
  }

  let url = canonMatch ? canonMatch[1] : `${DOMAIN}/${relPath.replace(/index\.html$/, '').replace(/\.html$/, '')}`;
  if (url !== `${DOMAIN}/` && !url.endsWith('/') && !is404) url += '/';

  return {
    relPath,
    is404,
    hasNoindex,
    url,
    title: titleMatch ? titleMatch[1].trim() : '机场翻 JichangF',
    description: descMatch ? descMatch[1].trim() : '',
    dateModified,
  };
}

function main() {
  if (!fs.existsSync(distDir)) {
    console.error(`错误：构建目录不存在 ${distDir}`);
    process.exit(1);
  }

  // 1. 生成 Pagefind 中文全文索引
  const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  execFileSync(
    npxCmd,
    ['pagefind', '--site', distDir, '--output-subdir', 'pagefind', '--force-language', 'zh'],
    { stdio: 'inherit' }
  );

  // 2. 扫描静态 HTML 产出页面元数据
  const htmlFiles = walkHtml(distDir);
  const pages = htmlFiles.map((f) => {
    const rel = path.relative(distDir, f).replace(/\\/g, '/');
    const html = fs.readFileSync(f, 'utf8');
    return extractPageMeta(html, rel);
  });

  // 3. 生成 robots.txt
  const robotsTxt = INDEXABLE
    ? `User-agent: *\nAllow: /\n\nSitemap: ${DOMAIN}/sitemap.xml\n`
    : `User-agent: *\nDisallow: /\n# Development lock (indexable: false). Do not allow indexing until launch authorization.\n`;
  fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf8');

  // 4. 生成 sitemap.xml（仅收录非 404 且非 noindex 页面；开发期严禁混入 noindex URL）
  const indexablePages = pages
    .filter((p) => !p.is404 && !p.hasNoindex)
    .sort((a, b) => a.url.localeCompare(b.url));

  const sitemapEntries = indexablePages
    .map(
      (p) =>
        `  <url>\n    <loc>${escapeXml(p.url)}</loc>\n    <lastmod>${p.dateModified}</lastmod>\n  </url>`
    )
    .join('\n');

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${
    INDEXABLE
      ? sitemapEntries
      : '  <!-- Development lock (indexable: false): noindex pages excluded from sitemap -->'
  }\n</urlset>\n`;
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');

  // 5. 生成 rss.xml（排除 404 与 /search/ 功能页，按更新日期及路由权重确定性排序并覆盖全站规范页）
  const feedPages = pages
    .filter((p) => !p.is404 && !p.url.includes('/404') && !p.url.endsWith('/search/') && !p.hasNoindex)
    .sort((a, b) => {
      if (b.dateModified !== a.dateModified) return b.dateModified.localeCompare(a.dateModified);
      if (a.url === `${DOMAIN}/`) return -1;
      if (b.url === `${DOMAIN}/`) return 1;
      return a.url.localeCompare(b.url);
    })
    .slice(0, 100);
  const rssItems = feedPages
    .map(
      (p) =>
        `    <item>\n      <title>${escapeXml(p.title)}</title>\n      <link>${escapeXml(p.url)}</link>\n      <guid>${escapeXml(p.url)}</guid>\n      <pubDate>${new Date(`${p.dateModified}T00:00:00Z`).toUTCString()}</pubDate>\n      <description>${escapeXml(p.description)}</description>\n    </item>`
    )
    .join('\n');

  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0">\n  <channel>\n    <title>机场翻 JichangF</title>\n    <link>${DOMAIN}/</link>\n    <description>机场推荐、梯子评测、套餐比较与网络生活指南</description>\n    <language>zh-cn</language>\n${rssItems}\n  </channel>\n</rss>\n`;
  fs.writeFileSync(path.join(distDir, 'rss.xml'), rssXml, 'utf8');

  console.log(
    `postbuild 完成 [indexable=${INDEXABLE}]：扫描 ${pages.length} HTML，Sitemap 写入 ${INDEXABLE ? indexablePages.length : 0} 条，RSS 写入 ${feedPages.length} 条。`
  );
}

main();
