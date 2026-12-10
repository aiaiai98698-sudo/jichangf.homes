<script setup lang="ts">
import { ref, computed } from 'vue';
import { brandsData } from '../utils/data';
import BrandCard from './BrandCard.vue';

const query = ref('');
const tierFilter = ref<'all' | 'featured' | 'standard' | 'historical'>('all');
const cycleFilter = ref<'all' | 'monthly' | 'yearly' | 'one_time'>('all');
const sortMode = ref<'commercial' | 'monthly_asc' | 'plans_desc'>('commercial');

const filteredBrands = computed(() => {
  const q = query.value.trim().toLowerCase();
  let list = brandsData.filter((b) => {
    if (tierFilter.value === 'featured' && !b.isCommercialFeatured) return false;
    if (tierFilter.value === 'standard' && (b.isCommercialFeatured || b.isHistorical)) return false;
    if (tierFilter.value === 'historical' && !b.isHistorical) return false;

    if (cycleFilter.value === 'monthly' && b.summaryPricing.minMonthlyCny === null) return false;
    if (cycleFilter.value === 'yearly' && b.summaryPricing.minYearlyActualCny === null && b.summaryPricing.yearlyApproxMonthlyCny === null) return false;
    if (cycleFilter.value === 'one_time' && !b.summaryPricing.hasOneTimePlan) return false;

    if (q) {
      const hay = [b.name, b.slug, b.networkSummary, b.entryPlanSummary, b.clientSummary, b.coupon || '']
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (sortMode.value === 'monthly_asc') {
    list = [...list].sort((a, b) => {
      const pa = a.summaryPricing.minMonthlyCny ?? Number.POSITIVE_INFINITY;
      const pb = b.summaryPricing.minMonthlyCny ?? Number.POSITIVE_INFINITY;
      return pa - pb || a.commercialOrder - b.commercialOrder;
    });
  } else if (sortMode.value === 'plans_desc') {
    list = [...list].sort((a, b) => b.summaryPricing.planCount - a.summaryPricing.planCount || a.commercialOrder - b.commercialOrder);
  }
  return list;
});

function resetFilters() {
  query.value = '';
  tierFilter.value = 'all';
  cycleFilter.value = 'all';
  sortMode.value = 'commercial';
}
</script>

<template>
  <section class="ff-dir-wrap" aria-label="机场品牌库筛选与目录">
    <div class="ff-dir-controls">
      <div class="ff-dir-search">
        <label for="ff-brand-search" class="ff-dir-label">检索品牌、协议或线路</label>
        <input
          id="ff-brand-search"
          v-model="query"
          type="search"
          placeholder="输入品牌名（如 光速云、Roxi、IEPL、VLESS）"
          class="ff-input"
        />
      </div>

      <div>
        <label for="ff-tier-select" class="ff-dir-label">资料层级</label>
        <select id="ff-tier-select" v-model="tierFilter" class="ff-input">
          <option value="all">全部 34 家品牌</option>
          <option value="featured">前 15 家重点推荐</option>
          <option value="standard">其余 15 家常规收录</option>
          <option value="historical">4 家历史档案</option>
        </select>
      </div>

      <div>
        <label for="ff-cycle-select" class="ff-dir-label">已知付款周期</label>
        <select id="ff-cycle-select" v-model="cycleFilter" class="ff-input">
          <option value="all">不限周期</option>
          <option value="monthly">有已知月付资料</option>
          <option value="yearly">有已知年付资料</option>
          <option value="one_time">含一次性流量档</option>
        </select>
      </div>

      <div>
        <label for="ff-sort-select" class="ff-dir-label">主动排序方式</label>
        <select id="ff-sort-select" v-model="sortMode" class="ff-input">
          <option value="commercial">默认商业展示顺序（非性能排名）</option>
          <option value="monthly_asc">已知入门月付由低到高</option>
          <option value="plans_desc">已记录套餐档位数量降序</option>
        </select>
      </div>
    </div>

    <div class="ff-dir-status">
      <span>当前匹配 <strong>{{ filteredBrands.length }}</strong> / {{ brandsData.length }} 家品牌（商业顺序不代表速度或稳定性排名）</span>
      <button v-if="query || tierFilter !== 'all' || cycleFilter !== 'all' || sortMode !== 'commercial'" type="button" class="ff-btn ff-btn-outline" style="padding: 5px 12px; font-size: 12.5px;" @click="resetFilters">
        重置筛选
      </button>
    </div>

    <div v-if="filteredBrands.length > 0" class="ff-dir-grid">
      <BrandCard v-for="b in filteredBrands" :key="b.id" :brand="b" />
    </div>
    <div v-else class="ff-dir-empty">
      <p style="margin: 0 0 10px; font-weight: 700;">未找到符合条件的品牌记录</p>
      <p style="margin: 0 0 14px; font-size: 14px; color: var(--ff-text-secondary);">请尝试清空关键词或放宽付款周期筛选条件。</p>
      <button type="button" class="ff-btn ff-btn-primary" @click="resetFilters">查看全部 34 家品牌</button>
    </div>
  </section>
</template>

<style scoped>
.ff-dir-controls {
  display: grid;
  grid-template-columns: 1.4fr 1fr 1fr 1.2fr;
  gap: 12px;
  padding: 16px;
  background: var(--ff-bg-page);
  border: 1px solid var(--ff-border-subtle);
  border-radius: var(--ff-radius-md);
  margin: 18px 0 12px;
}
@media (max-width: 900px) {
  .ff-dir-controls { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 540px) {
  .ff-dir-controls { grid-template-columns: 1fr; }
}
.ff-dir-label {
  display: block;
  font-size: 12px;
  font-weight: 700;
  color: var(--ff-text-secondary);
  margin-bottom: 5px;
}
.ff-input {
  width: 100%;
  padding: 9px 11px;
  border: 1px solid var(--ff-border-strong);
  border-radius: var(--ff-radius-sm);
  background: var(--ff-bg-content);
  color: var(--ff-text-primary);
  font-size: 14px;
}
.ff-dir-status {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 16px;
  font-size: 13.5px;
  color: var(--ff-text-secondary);
}
.ff-dir-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}
@media (max-width: 980px) {
  .ff-dir-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 620px) {
  .ff-dir-grid { grid-template-columns: 1fr; }
}
.ff-dir-empty {
  padding: 36px 20px;
  text-align: center;
  border: 1px dashed var(--ff-border-strong);
  border-radius: var(--ff-radius-md);
}
</style>
