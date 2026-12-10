<script setup lang="ts">
import type { BrandRecord } from '../utils/data';
import BrandMonogram from './BrandMonogram.vue';

const props = defineProps<{
  brand: BrandRecord;
}>();

function priceHighlight(b: BrandRecord): string {
  const sp = b.summaryPricing;
  if (sp.minMonthlyCny !== null) {
    return `月付 ¥${sp.minMonthlyCny} 起` + (sp.minMonthlyTrafficGb ? ` · ${sp.minMonthlyTrafficGb}GB/月` : '');
  }
  if (sp.minYearlyActualCny !== null) {
    return `年付 ¥${sp.minYearlyActualCny} 起`;
  }
  if (sp.yearlyApproxMonthlyCny !== null) {
    return `年付折合约 ¥${sp.yearlyApproxMonthlyCny}/月` + (sp.yearlyTrafficGb ? ` · ${sp.yearlyTrafficGb}GB` : '');
  }
  return '详见档案摘要';
}
</script>

<template>
  <article class="ff-folio-card ff-fold-corner ff-bcard">
    <div class="ff-bcard-head">
      <BrandMonogram
        :name="brand.name"
        :size="44"
        :variant="brand.isPrimary ? 'purple' : (brand.isHistorical ? 'muted' : (brand.isCommercialFeatured ? 'amber' : 'purple'))"
      />
      <div style="min-width: 0; flex: 1;">
        <div class="ff-bcard-badges">
          <span class="ff-badge" :class="brand.isPrimary ? 'ff-badge-amber' : (brand.isHistorical ? 'ff-badge-muted' : 'ff-badge-purple')">
            #{{ String(brand.commercialOrder).padStart(2, '0') }} · {{ brand.tierLabel }}
          </span>
          <span v-if="brand.operatingSince" class="ff-badge ff-badge-muted">{{ brand.operatingSince }} 年资料</span>
        </div>
        <h3 class="ff-bcard-title">
          <a :href="`/brands/${brand.slug}/`">{{ brand.name }}</a>
        </h3>
      </div>
    </div>

    <div class="ff-bcard-price tabular-nums">{{ priceHighlight(brand) }}</div>

    <p class="ff-bcard-desc">
      {{ brand.networkSummary || brand.entryPlanSummary }}
    </p>

    <div class="ff-bcard-meta">
      <span>资料状态：{{ brand.evidenceCoverage.statusLabel }}</span>
      <span v-if="brand.coupon">优惠码：{{ brand.coupon }}</span>
    </div>

    <div class="ff-bcard-foot">
      <a :href="`/brands/${brand.slug}/`" class="ff-bcard-link">查看档案与评测 →</a>
      <a
        v-if="brand.affiliateUrl"
        :href="brand.affiliateUrl"
        target="_blank"
        rel="nofollow sponsored noopener"
        class="ff-bcard-ext"
        title="含推广链接，通过链接注册可能为本站带来佣金"
      >
        注册入口（推广）↗
      </a>
    </div>
  </article>
</template>

<style scoped>
.ff-bcard {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.ff-bcard-head {
  display: flex;
  align-items: center;
  gap: 12px;
}
.ff-bcard-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 4px;
}
.ff-bcard-title {
  margin: 0;
  font-size: 17px;
  line-height: 1.3;
}
.ff-bcard-title a {
  color: var(--ff-text-primary);
}
.ff-bcard-title a:hover {
  color: var(--ff-brand-primary);
}
.ff-bcard-price {
  font-size: 15px;
  font-weight: 700;
  color: var(--ff-brand-primary);
  background: var(--ff-bg-tint);
  padding: 6px 10px;
  border-radius: var(--ff-radius-sm);
}
.ff-bcard-desc {
  margin: 0;
  font-size: 13.5px;
  color: var(--ff-text-secondary);
  line-height: 1.6;
  flex: 1;
}
.ff-bcard-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  font-size: 12px;
  color: var(--ff-text-secondary);
}
.ff-bcard-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--ff-border-subtle);
  font-size: 13px;
  font-weight: 600;
}
.ff-bcard-ext {
  color: var(--ff-brand-accent-dark);
}
</style>
