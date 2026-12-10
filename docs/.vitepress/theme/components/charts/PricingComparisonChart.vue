<script setup lang="ts">
import { computed } from 'vue';
import { plansData, brandsData } from '../../utils/data';
import ReportFrame from './ReportFrame.vue';

const props = withDefaults(defineProps<{
  cycle?: 'monthly' | 'yearly' | 'one_time';
  limit?: number;
}>(), {
  cycle: 'monthly',
  limit: 10,
});

const historicalSet = new Set(brandsData.filter((b) => b.isHistorical).map((b) => b.id));

const items = computed(() => {
  const rows = plansData.filter(
    (p) => p.billingCycle === props.cycle && !p.isHistorical && !historicalSet.has(p.brandId) && p.priceCny !== null && p.trafficGb !== null
  );
  // pick cheapest entry per brand for clean same-cycle comparison
  const byBrand = new Map<string, (typeof rows)[number]>();
  for (const r of rows) {
    const prev = byBrand.get(r.brandId);
    if (!prev || (r.priceCny! < prev.priceCny!)) {
      byBrand.set(r.brandId, r);
    }
  }
  return Array.from(byBrand.values())
    .sort((a, b) => (a.priceCny! - b.priceCny!))
    .slice(0, props.limit);
});

const maxPrice = computed(() => Math.max(...items.value.map((i) => i.priceCny || 0), 50));

const titleLabel = computed(() => {
  if (props.cycle === 'yearly') return '现行录入品牌最低年付实际支付金额对照（非历史）';
  if (props.cycle === 'one_time') return '现行录入品牌一次性流量包实际支付金额对照';
  return '现行录入品牌入门月付实际支付金额对照（完整表格记录）';
});
</script>

<template>
  <ReportFrame
    :title="titleLabel"
    brand-name="F-Fare 套餐价格研究"
    report-type="05 同口径价格对比"
    source-label="结构化套餐表 · 品牌资料"
    observed-at="2026-12-09"
    limitations="仅纳入具备完整表格记录且非历史档案的品牌；仅给近似折算价而缺少实付总额的品牌（如大佬云等）不混入实付柱状图。"
  >
    <div v-if="items.length > 0" class="ff-lab-subpanel" style="margin-bottom: 14px;">
      <svg
        width="680"
        :height="items.length * 38 + 20"
        :viewBox="`0 0 680 ${items.length * 38 + 20}`"
        role="img"
        :aria-label="titleLabel"
        style="width: 100%; height: auto; display: block;"
      >
        <g v-for="(item, idx) in items" :key="item.planId" :transform="`translate(0, ${idx * 38 + 10})`">
          <text x="6" y="19" fill="#F1F5F9" font-size="12.5" font-weight="600">{{ item.brandName }}</text>
          <rect x="110" y="5" width="380" height="18" rx="4" fill="#1E2B40" stroke="#334155"/>
          <rect
            x="110"
            y="5"
            :width="Math.max(10, Math.round(((item.priceCny || 0) / maxPrice) * 380))"
            height="18"
            rx="4"
            fill="#E9A36F"
          />
          <text x="502" y="19" fill="#F1F5F9" font-size="12" font-family="ui-monospace, monospace">
            ¥{{ item.priceCny }} · {{ item.trafficGb }}GB
          </text>
        </g>
      </svg>
    </div>

    <div style="overflow-x: auto;">
      <table class="ff-lab-price-table tabular-nums">
        <thead>
          <tr>
            <th>品牌</th>
            <th>代表套餐</th>
            <th>实际付款</th>
            <th>名义流量</th>
            <th>重置规则</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in items" :key="item.planId">
            <td><a :href="`/brands/${item.brandId}/`" style="color: #E9A36F;">{{ item.brandName }}</a></td>
            <td>{{ item.name }}</td>
            <td>¥{{ item.priceCny }}</td>
            <td>{{ item.trafficGb }} GB</td>
            <td>{{ item.resetLabel }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </ReportFrame>
</template>

<style scoped>
.ff-lab-price-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13.5px;
  color: var(--ff-lab-text);
}
.ff-lab-price-table th, .ff-lab-price-table td {
  padding: 8px 10px;
  border: 1px solid var(--ff-lab-border);
  text-align: left;
  white-space: nowrap;
}
.ff-lab-price-table th {
  background: var(--ff-lab-panel-alt);
  color: var(--ff-brand-accent);
}
</style>
