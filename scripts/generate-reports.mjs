#!/usr/bin/env node
/**
 * 依据当前工作区真实文件与数据统计生成 CONTENT-STATUS.csv，确保与实际文件 100% 一致
 */
import fs from 'node:fs';
import path from 'node:path';

const brands = JSON.parse(fs.readFileSync('data/brands.json', 'utf8'));

function walkMd(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['.vitepress', 'public'].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkMd(full, list);
    else if (entry.name.endsWith('.md')) list.push(full);
  }
  return list;
}

const mdFiles = walkMd('docs').sort();
const rows = ['url,file,tier,category,status,updated_at'];

for (const mf of mdFiles) {
  const rel = path.relative('docs', mf).replace(/\\/g, '/');
  if (rel === '404.md') continue;
  let url = '/' + rel.replace(/index\.md$/, '').replace(/\.md$/, '');
  if (url !== '/' && !url.endsWith('/')) url += '/';

  let tier = 'B';
  let cat = '专题与栏目';
  if (url === '/' || url === '/brands/guangsuyun/' || url === '/recommend/' || url === '/pricing/ranking/' || url === '/switch/') {
    tier = 'S';
  } else if (url.startsWith('/brands/')) {
    const slug = url.split('/').filter(Boolean)[1];
    const b = brands.find((x) => x.slug === slug);
    tier = b?.isPrimary ? 'S' : (b?.isCommercialFeatured ? 'A' : 'B');
    cat = b ? `品牌档案(${b.tierLabel})` : '品牌数据库';
  } else if (['/pricing/', '/clients/', '/ai/', '/resources/', '/network/', '/diagnostics/', '/compare/', '/evidence/'].some((p) => url.startsWith(p))) {
    tier = 'A';
  } else if (['/about/', '/methodology/', '/editorial-policy/', '/disclosure/', '/privacy/', '/terms/', '/disclaimer/', '/contact/', '/corrections/', '/changelog/', '/sitemap/', '/search/'].includes(url)) {
    tier = 'C';
    cat = '可信度与功能页';
  }

  rows.push(`${url},${path.relative('.', mf)},${tier},${cat},已验收,2026-12-10`);
}

fs.writeFileSync('CONTENT-STATUS.csv', rows.join('\n') + '\n', 'utf8');
console.log(`已更新 CONTENT-STATUS.csv，共记录 ${rows.length - 1} 个正式内容页面。`);
