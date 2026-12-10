<script setup lang="ts">
import { computed } from 'vue';
import { brandsData, getBrandBySlug } from '../utils/data';
import BrandMonogram from './BrandMonogram.vue';

const props = defineProps<{
  brandId: string;
}>();

const current = computed(() => getBrandBySlug(props.brandId));

const relatedList = computed(() => {
  const cur = current.value;
  if (!cur) return [];

  const curMonthly = cur.summaryPricing.minMonthlyCny;
  const curYearly = cur.summaryPricing.minYearlyActualCny;
  const curApprox = cur.summaryPricing.yearlyApproxMonthlyCny;
  const curHasOneTime = cur.summaryPricing.hasOneTimePlan;

  const candidates = brandsData
    .filter((b) => b.slug !== props.brandId && !b.isHistorical)
    .map((b) => {
      let score = 0;
      let tag = '相近周期参考';

      if (curApprox !== null && Math.abs(curApprox - 5.6) < 0.5 && b.summaryPricing.yearlyApproxMonthlyCny !== null && Math.abs(b.summaryPricing.yearlyApproxMonthlyCny - 5.6) < 0.5) {
        score += 90;
        tag = '同属约 5.6 元/月摘要群体';
      } else if (curMonthly !== null && b.summaryPricing.minMonthlyCny !== null && Math.abs(curMonthly - b.summaryPricing.minMonthlyCny) <= 6) {
        score += 80 - Math.abs(curMonthly - b.summaryPricing.minMonthlyCny) * 5;
        tag = `同价位月付对比（¥${b.summaryPricing.minMonthlyCny}起）`;
      } else if (curYearly !== null && b.summaryPricing.minYearlyActualCny !== null && Math.abs(curYearly - b.summaryPricing.minYearlyActualCny) <= 45) {
        score += 75;
        tag = `相近年付支出（¥${b.summaryPricing.minYearlyActualCny}/年）`;
      } else if (curHasOneTime && b.summaryPricing.hasOneTimePlan) {
        score += 70;
        tag = '均提供一次性不限时套餐';
      }

      if (b.isCommercialFeatured) score += 15;
      if (b.slug === 'guangsuyun') score += 10;

      return { brand: b, score, tag };
    })
    .sort((a, b) => b.score - a.score || a.brand.commercialOrder - b.brand.commercialOrder)
    .slice(0, 4);

  return candidates;
});
</script>

<template>
  <section v-if="relatedList.length > 0" class="ff-related-box" aria-label="同价位与同周期品牌横向关联">
    <div class="ff-related-head">
      <div>
        <span class="ff-badge ff-badge-purple">横向关联导览 · F-Flip</span>
        <h3 style="margin: 6px 0 2px;">与 {{ current?.name }} 同预算或同周期的可比品牌</h3>
      </div>
      <a href="/compare/" style="font-size: 13px; font-weight: 700;">打开多品牌对比实验室 →</a>
    </div>

    <div class="ff-related-grid">
      <a
        v-for="item in relatedList"
        :key="item.brand.slug"
        :href="`/brands/${item.brand.slug}/`"
        class="ff-folio-card ff-fold-corner ff-related-card"
      >
        <div class="ff-rel-top">
          <BrandMonogram :name="item.brand.name" :size="36" :variant="item.brand.isPrimary ? 'purple' : 'amber'" />
          <div style="min-width: 0;">
            <strong class="ff-rel-name">{{ item.brand.name }}</strong>
            <span class="ff-rel-tag">{{ item.tag }}</span>
          </div>
        </div>
        <p class="ff-rel-summary">{{ item.brand.entryPlanSummary }}</p>
      </a>
    </div>
  </section>
</template>

<style scoped>
.ff-related-box {
  margin: 28px 0 18px;
  padding: 20px;
  background: var(--ff-bg-page);
  border: 1px solid var(--ff-border-subtle);
  border-radius: var(--ff-radius-md);
}
.ff-related-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 10px;
  margin-bottom: 14px;
}
.ff-related-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
@media (max-width: 640px) {
  .ff-related-grid { grid-template-columns: 1fr; }
}
.ff-related-card {
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.ff-rel-top {
  display: flex;
  align-items: center;
  gap: 10px;
}
.ff-rel-name {
  display: block;
  font-size: 15px;
  color: var(--ff-brand-primary);
}
.ff-rel-tag {
  display: block;
  font-size: 12px;
  color: var(--ff-brand-accent-dark);
  font-weight: 600;
}
.ff-rel-summary {
  margin: 0;
  font-size: 12.5px;
  color: var(--ff-text-secondary);
  line-height: 1.5;
}
</style>
