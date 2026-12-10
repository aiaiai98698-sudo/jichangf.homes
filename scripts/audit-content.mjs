#!/usr/bin/env node
/**
 * 内容排版与静态HTML质量全量审计
 */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const docsDir = path.resolve('docs');
const distDir = path.resolve('docs/.vitepress/dist');

function walk(dir, ext, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['.vitepress', 'node_modules', 'pagefind', 'assets', 'public'].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, ext, list);
    else if (entry.name.endsWith(ext)) list.push(full);
  }
  return list;
}

const mdFiles = walk(docsDir, '.md');
const htmlFiles = walk(distDir, '.html');

const bareCjkUrlIssues = [];
const oddStarsMd = [];
for (const mf of mdFiles) {
  const txt = fs.readFileSync(mf, 'utf8');
  // 检查裸 URL 紧贴中文标点
  const body = txt.replace(/^---[\s\S]*?---\r?\n/, '');
  const bareMatch = body.match(/(?<!\]\()(?<!href=")(?<!`)https?:\/\/[^\s)>"'`]+[。，、；：！？）】》]/g);
  if (bareMatch) {
    bareCjkUrlIssues.push({ file: path.relative('.', mf), match: bareMatch });
  }
  // 检查奇数个 **
  const starCount = (body.match(/\*\*/g) || []).length;
  if (starCount % 2 !== 0) {
    oddStarsMd.push(path.relative('.', mf));
  }
}

assert.equal(bareCjkUrlIssues.length, 0, `发现裸 URL 紧贴中文标点: ${JSON.stringify(bareCjkUrlIssues)}`);
assert.equal(oddStarsMd.length, 0, `发现奇数个 ** 语法错误: ${oddStarsMd.join(', ')}`);

// 检查构建后的 HTML：0 空白页、0 未解析 **、0 同页重复 <h2>、0 英文枚举泄露、0 T00:00:00.000Z、显式宽高
const emptyHtml = [];
const unparsedStarsHtml = [];
const dupH2Pages = [];
const leakedEnums = [];
const isoTimeLeaks = [];
const missingSizeMedia = [];

for (const hf of htmlFiles) {
  const rel = path.relative(distDir, hf);
  if (rel === '404.html') continue;
  const html = fs.readFileSync(hf, 'utf8');

  // 提取 main 区域可见内容
  const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  const mainHtml = mainMatch ? mainMatch[1] : html;
  const visibleText = mainHtml
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (visibleText.length < 120) {
    emptyHtml.push(rel);
  }
  if (visibleText.includes('**')) {
    unparsedStarsHtml.push(rel);
  }
  if (/T00:00:00\.000Z/.test(visibleText)) {
    isoTimeLeaks.push(rel);
  }
  if (/\b(vendor_reported|user_supplied|historical_disabled|active_unverified)\b/.test(visibleText)) {
    leakedEnums.push(rel);
  }

  // 检查重复 <h2>
  const h2s = [...mainHtml.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) =>
    m[1].replace(/<[^>]+>/g, '').trim()
  );
  const h2Set = new Set(h2s);
  if (h2Set.size !== h2s.length) {
    dupH2Pages.push({ page: rel, h2s });
  }

  // 检查 <img> 显式 width/height（仅校验页面静态输出 img 与主要图标 svg）
  for (const imgTag of mainHtml.matchAll(/<img\b[^>]*>/gi)) {
    const tag = imgTag[0];
    if (!/\bwidth="/i.test(tag) || !/\bheight="/i.test(tag)) {
      missingSizeMedia.push({ page: rel, tag: tag.slice(0, 80) });
    }
  }
}

assert.equal(emptyHtml.length, 0, `发现空白或内容过薄页面: ${emptyHtml.join(', ')}`);
assert.equal(unparsedStarsHtml.length, 0, `发现未解析 ** 字符页面: ${unparsedStarsHtml.join(', ')}`);
assert.equal(dupH2Pages.length, 0, `发现同页重复 <h2>: ${JSON.stringify(dupH2Pages)}`);
assert.equal(leakedEnums.length, 0, `发现泄露英文内部状态枚举词页面: ${leakedEnums.join(', ')}`);
assert.equal(isoTimeLeaks.length, 0, `发现未经 YYYY-MM-DD 格式化的 ISO 日期: ${isoTimeLeaks.join(', ')}`);
assert.equal(missingSizeMedia.length, 0, `发现缺少显式 width/height 的图片: ${JSON.stringify(missingSizeMedia)}`);

// 校验 26 个一级/二级专题字数基线（23 个编辑型万字级净字符 >= 7,500；3 个工具/库手册 >= 4,500）
const editorialLongTargets = [
  'docs/recommend/index.md',
  'docs/recommend/ranking/index.md',
  'docs/reviews/index.md',
  'docs/pricing/index.md',
  'docs/pricing/ranking/index.md',
  'docs/pricing/budget/index.md',
  'docs/pricing/monthly/index.md',
  'docs/pricing/yearly/index.md',
  'docs/pricing/one-time/index.md',
  'docs/switch/index.md',
  'docs/evidence/index.md',
  'docs/guides/index.md',
  'docs/guides/subscription-and-migration/index.md',
  'docs/clients/index.md',
  'docs/clients/windows/index.md',
  'docs/clients/macos/index.md',
  'docs/clients/android/index.md',
  'docs/clients/ios/index.md',
  'docs/clients/linux-openwrt/index.md',
  'docs/network/index.md',
  'docs/diagnostics/index.md',
  'docs/ai/index.md',
  'docs/resources/index.md',
];
const toolManualTargets = [
  'docs/switch/checklist/index.md',
  'docs/compare/index.md',
  'docs/brands/index.md',
];
const featuredBrandTargets = [
  'docs/brands/twilight/index.md',
  'docs/brands/flycat/index.md',
  'docs/brands/breezenet/index.md',
  'docs/brands/dalaoyun/index.md',
  'docs/brands/xingdaomeng/index.md',
  'docs/brands/jilianyun/index.md',
  'docs/brands/speedworld/index.md',
  'docs/brands/invisible/index.md',
  'docs/brands/u1s1/index.md',
  'docs/brands/weitu/index.md',
  'docs/brands/guangnianti/index.md',
  'docs/brands/kuaili/index.md',
  'docs/brands/ermaoyun/index.md',
  'docs/brands/roxi/index.md',
];
const countNetChars = (filePath) => {
  const txt = fs.readFileSync(path.resolve(filePath), 'utf8');
  const body = txt.replace(/^---[\s\S]*?---\r?\n/, '');
  return (body.match(/[\u4e00-\u9fff0-9A-Za-z]/g) || []).length;
};
const belowTarget = [];
for (const f of editorialLongTargets) {
  const n = countNetChars(f);
  if (n < 7500) belowTarget.push(`${f} (${n} < 7500)`);
}
for (const f of toolManualTargets) {
  const n = countNetChars(f);
  if (n < 4500) belowTarget.push(`${f} (${n} < 4500)`);
}
for (const f of featuredBrandTargets) {
  const n = countNetChars(f);
  if (n < 4500) belowTarget.push(`${f} (${n} < 4500)`);
}
assert.equal(belowTarget.length, 0, `以下页面净字数未达标: ${belowTarget.join(', ')}`);

console.log(`audit:content PASSED — 已核验 ${mdFiles.length} 篇 Markdown 与 ${htmlFiles.length} 份静态 HTML（含 23 篇万字级专题、3 篇工具手册与 14 篇 A 级商业推荐品牌深评字数达标，0 空白页、0 未解析**、0 重复H2、0 英文枚举泄露）。`);
