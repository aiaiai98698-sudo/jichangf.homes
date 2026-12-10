import brandsRaw from '../../../../data/brands-lite.json';
import plansRaw from '../../../../data/plans-lite.json';
import affiliateLinksRaw from '../../../../data/affiliate-links.json';
import sourceRegistryRaw from '../../../../data/source-registry.json';

export type BrandRecord = (typeof brandsRaw)[number];
export type PlanRecord = (typeof plansRaw)[number];
export type AffiliateLinkRecord = (typeof affiliateLinksRaw)[number];

export const brandsData = brandsRaw;
export const plansData = plansRaw;
export const affiliateLinksData = affiliateLinksRaw;
export const sourceRegistryData = sourceRegistryRaw;

export function getBrandBySlug(slug: string): BrandRecord | undefined {
  return brandsData.find((b) => b.slug === slug);
}

export function getPlansByBrand(slug: string): PlanRecord[] {
  return plansData.filter((p) => p.brandId === slug);
}

export function getAffiliateByBrand(slug: string): AffiliateLinkRecord | undefined {
  return affiliateLinksData.find((a) => a.brandId === slug);
}

export function formatSourceStatusZh(status: string): string {
  const map: Record<string, string> = {
    vendor_reported: '品牌资料记载',
    vendor_reported_historical: '历史文字记录（非实测）',
    user_supplied: '用户核实资料',
    active_unverified: '原文保留（待核验）',
    active_corrected: '已按勘误修正（待核验）',
    historical_disabled: '历史档案（未启用入口）',
    conflict_disabled: '存在候选冲突（待确认）',
    missing_disabled: '未提供入口',
    limited_or_event: '限时 / 限量活动档',
    historical: '历史档案记录',
    unknown: '未知 / 待核实',
  };
  return map[status] || '资料整理中';
}

export function formatBillingCycleZh(cycle: string): string {
  const map: Record<string, string> = {
    monthly: '月付',
    quarterly: '季付',
    semi_annual: '半年付',
    yearly: '年付',
    biennial: '两年付',
    triennial: '三年付',
    one_time: '一次性',
    free: '免费档',
  };
  return map[cycle] || '未知周期';
}

export function formatDateZh(raw?: string | null): string {
  if (!raw) return '2026-12-10';
  const m = raw.match(/^(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : raw;
}

export function calcNominalPerGb(priceCny: number | null, trafficGb: number | null, billingCycle: string, resetCycle: string): number | null {
  if (priceCny === null || trafficGb === null || trafficGb <= 0) return null;
  let totalQuota = trafficGb;
  if (resetCycle === 'monthly_reset') {
    const mult: Record<string, number> = {
      monthly: 1,
      quarterly: 3,
      semi_annual: 6,
      yearly: 12,
      biennial: 24,
      triennial: 36,
    };
    totalQuota = trafficGb * (mult[billingCycle] || 1);
  } else if (resetCycle === 'unknown') {
    return null;
  }
  return Math.round((priceCny / totalQuota) * 1000) / 1000;
}
