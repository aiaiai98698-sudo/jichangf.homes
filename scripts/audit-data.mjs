#!/usr/bin/env node
/**
 * 数据与仓库卫生全量审计
 */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const brands = JSON.parse(fs.readFileSync('data/brands.json', 'utf8'));
const plans = JSON.parse(fs.readFileSync('data/plans.json', 'utf8'));
const affiliateLinks = JSON.parse(fs.readFileSync('data/affiliate-links.json', 'utf8'));
const clients = JSON.parse(fs.readFileSync('data/clients.json', 'utf8'));
const aiTools = JSON.parse(fs.readFileSync('data/ai-tools.json', 'utf8'));
const freeResources = JSON.parse(fs.readFileSync('data/free-resources.json', 'utf8'));
const registry = JSON.parse(fs.readFileSync('data/source-registry.json', 'utf8'));

// 1. 品牌数量、唯一 ID 与顺位
assert.equal(brands.length, 34, '品牌总数必须为 34');
const slugs = new Set(brands.map((b) => b.slug));
assert.equal(slugs.size, 34, '品牌 slug 必须唯一');
assert.equal(brands[0].slug, 'guangsuyun', '第一主推必须为光速云');
assert.equal(brands.filter((b) => b.isCommercialFeatured).length, 15, '商业重点推荐必须为 15 家');
assert.equal(brands.filter((b) => b.isHistorical).length, 4, '历史品牌档案必须为 4 家');

// 2. 光速云七档套餐与首页固定四档
const gsyPlans = plans.filter((p) => p.brandId === 'guangsuyun');
assert.equal(gsyPlans.length, 7, '光速云必须完整保留 7 档套餐');
const gsyFixed = brands[0].specialDetails?.fixedHomePlans || [];
assert.equal(gsyFixed.length, 4, '光速云首页固定展示必须为 4 档');
assert.deepEqual(
  gsyFixed.map((p) => p.billingCycle),
  ['monthly', 'monthly', 'yearly', 'one_time'],
  '光速云固定四档顺序必须为 月付 → 年付 → 一次性'
);

// 3. 原始价格行与缺失保留
assert.equal(registry.statistics.rawPriceRowCount, 231, '原始含价格行审计数必须为 231');
assert.equal(plans.filter((p) => p.priceCny === null).length, 0, '不允许出现无法解析价格的套餐');
assert.equal(plans.filter((p) => p.trafficGb === null).length, 13, '浪网与灵动云 13 条缺失流量必须保留 null');

// 4. 推广链接与禁用边界
const kuaili = affiliateLinks.find((a) => a.brandId === 'kuaili');
assert.equal(kuaili?.activeUrl, 'https://work.kuailicloud.cc/#/?code=AiqyM8oG', '快狸必须使用附录 A 修正链接');
for (const slug of ['yuzoucloud', 'lingdongcloud', 'wavenet', 'edgenova', 'firefly', 'yunjiexian']) {
  const rec = affiliateLinks.find((a) => a.brandId === slug);
  assert.equal(rec?.activeUrl, null, `${slug} 必须禁用对外注册 CTA 按钮`);
}

// 5. 三大知识库计数与跨库去重
assert.equal(clients.length, 28, '客户端档案必须为 28 份');
assert.equal(aiTools.length, 45, 'AI 工具档案必须为 45 份');
assert.equal(freeResources.length, 48, '免费资源档案必须为 48 份');
assert.equal(registry.statistics.crossLibrarySharedEntities, 6, '跨库共享实体必须为 6 个');
assert.equal(registry.statistics.uniqueEntitiesTotal, 149, '全站去重实体总数必须为 149');

// 6. 仓库卫生：严禁写入任何本机绝对路径
const badPaths = [];
function scanNoMachinePath(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.git', 'dist', 'cache', 'tmp-prod-dist', 'test-results'].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scanNoMachinePath(full);
    } else if (/\.(md|ts|mjs|js|vue|css|json|csv|conf|txt)$/i.test(entry.name) || entry.name === '.htaccess' || entry.name === '_headers') {
      const text = fs.readFileSync(full, 'utf8');
      if (/\/Users\/[a-zA-Z0-9_-]+/.test(text)) {
        badPaths.push(full);
      }
    }
  }
}
scanNoMachinePath('.');
assert.equal(badPaths.length, 0, `发现包含本机绝对路径的文件: ${badPaths.join(', ')}`);

console.log('audit:data PASSED — 34 品牌、231 价格行、28 客户端、45 AI、48 免费资源（149 去重实体）与零本机路径全部校验通过。');
