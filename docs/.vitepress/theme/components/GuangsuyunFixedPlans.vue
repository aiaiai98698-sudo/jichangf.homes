<script setup lang="ts">
import { getBrandBySlug } from '../utils/data';
import AffiliateCta from './AffiliateCta.vue';

const gsy = getBrandBySlug('guangsuyun');
const fixedPlans = gsy?.specialDetails?.fixedHomePlans || [];
</script>

<template>
  <section class="ff-gsy-fixed" aria-label="光速云固定四档套餐展示">
    <div class="ff-gsy-fixed-head">
      <div>
        <span class="ff-badge ff-badge-amber">第一主推品牌 · 固定四档展示</span>
        <h3 style="margin: 8px 0 4px; color: var(--ff-brand-primary);">光速云主力套餐（按月付 → 年付 → 一次性固定顺位）</h3>
        <p style="margin: 0; font-size: 13.5px; color: var(--ff-text-secondary);">
          依据品牌资料如实陈列四档代表性套餐，不使用智能排序、自动匹配或动态调价。新人优惠码：<strong class="tabular-nums">AMM</strong>（具体折扣与适用套餐以官方页面结算为准）。
        </p>
      </div>
      <a href="/brands/guangsuyun/" class="ff-btn ff-btn-outline">查看完整七档与评测 →</a>
    </div>

    <div class="ff-gsy-grid">
      <div v-for="(plan, idx) in fixedPlans" :key="plan.planId" class="ff-folio-card ff-fold-corner ff-gsy-card">
        <div class="ff-gsy-card-top">
          <span class="ff-badge ff-badge-purple">{{ idx + 1 }}. {{ plan.billingLabel }}</span>
          <span class="ff-gsy-plan-name">{{ plan.name }}</span>
        </div>
        <div class="ff-gsy-price tabular-nums">{{ plan.priceText }}</div>
        <div class="ff-gsy-quota tabular-nums">名义流量：{{ plan.trafficText }}</div>
        <p class="ff-gsy-note">{{ plan.note }}</p>
      </div>
    </div>

    <AffiliateCta brand-id="guangsuyun" label="前往光速云注册（优惠码 AMM）" />
  </section>
</template>

<style scoped>
.ff-gsy-fixed {
  background: var(--ff-bg-content);
  border: 1px solid var(--ff-border-strong);
  border-radius: var(--ff-radius-lg);
  padding: 24px;
  margin: 24px 0;
}
.ff-gsy-fixed-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 18px;
}
.ff-gsy-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}
@media (max-width: 960px) {
  .ff-gsy-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 540px) {
  .ff-gsy-grid { grid-template-columns: 1fr; }
}
.ff-gsy-card {
  padding: 16px;
}
.ff-gsy-card-top {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
}
.ff-gsy-plan-name {
  font-size: 16px;
  font-weight: 700;
  color: var(--ff-text-primary);
}
.ff-gsy-price {
  margin-top: 10px;
  font-size: 24px;
  font-weight: 800;
  color: var(--ff-brand-primary);
}
.ff-gsy-quota {
  margin-top: 4px;
  font-size: 14px;
  font-weight: 600;
  color: var(--ff-brand-accent-dark);
}
.ff-gsy-note {
  margin: 8px 0 0;
  font-size: 12.5px;
  color: var(--ff-text-secondary);
  line-height: 1.5;
}
</style>
