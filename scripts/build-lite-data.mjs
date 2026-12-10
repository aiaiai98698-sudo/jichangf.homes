#!/usr/bin/env node
/**
 * 裁剪前端渲染用轻量数据（brands-lite.json / plans-lite.json），
 * 去除冗余候选词、原始问答与大段描述，保留页面组件所需全部字段。
 */
import fs from 'node:fs';

const brands = JSON.parse(fs.readFileSync('data/brands.json', 'utf8'));
const plans = JSON.parse(fs.readFileSync('data/plans.json', 'utf8'));

const brandsLite = brands.map((b) => ({
  id: b.id,
  slug: b.slug,
  commercialOrder: b.commercialOrder,
  name: b.name,
  tier: b.tier,
  tierLabel: b.tierLabel,
  isPrimary: b.isPrimary,
  isCommercialFeatured: b.isCommercialFeatured,
  isHistorical: b.isHistorical,
  operatingSince: b.operatingSince,
  coupon: b.coupon,
  entryPlanSummary: b.entryPlanSummary,
  networkSummary: b.networkSummary,
  clientSummary: b.clientSummary,
  limitsSummary: b.limitsSummary,
  summaryPricing: b.summaryPricing,
  historicalSpeed: b.historicalSpeed,
  aiStreamingNotes: b.aiStreamingNotes,
  affiliateStatus: b.affiliateStatus,
  affiliateUrl: b.affiliateUrl,
  affiliateNote: b.affiliateNote,
  evidenceCoverage: b.evidenceCoverage,
  sourceMeta: { updatedAt: b.sourceMeta?.updatedAt || '2026-12-09' },
  ...(b.specialDetails ? { specialDetails: b.specialDetails } : {}),
}));

const plansLite = plans.map((p) => ({
  planId: p.planId,
  brandId: p.brandId,
  brandName: p.brandName,
  name: p.name,
  billingCycle: p.billingCycle,
  billingLabel: p.billingLabel,
  priceCny: p.priceCny,
  trafficGb: p.trafficGb,
  resetCycle: p.resetCycle,
  resetLabel: p.resetLabel,
  isHistorical: p.isHistorical,
  saleStatus: p.saleStatus,
}));

fs.writeFileSync('data/brands-lite.json', JSON.stringify(brandsLite) + '\n', 'utf8');
fs.writeFileSync('data/plans-lite.json', JSON.stringify(plansLite) + '\n', 'utf8');

console.log(
  `brands-lite.json: ${(fs.statSync('data/brands-lite.json').size / 1024).toFixed(1)} KB, ` +
    `plans-lite.json: ${(fs.statSync('data/plans-lite.json').size / 1024).toFixed(1)} KB`
);
