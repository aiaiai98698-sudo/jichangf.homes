<script setup lang="ts">
import { computed } from 'vue';
import { getPlansByBrand, calcNominalPerGb, formatSourceStatusZh } from '../utils/data';

const props = defineProps<{
  brandId: string;
}>();

const plans = computed(() => getPlansByBrand(props.brandId));

function formatApproxMonthly(priceCny: number | null, cycle: string): string {
  if (priceCny === null) return '未知';
  if (cycle === 'yearly') return `${(priceCny / 12).toFixed(2)} 元/月（年付折算）`;
  if (cycle === 'quarterly') return `${(priceCny / 3).toFixed(2)} 元/月（季付折算）`;
  if (cycle === 'semi_annual') return `${(priceCny / 6).toFixed(2)} 元/月（半年折算）`;
  if (cycle === 'biennial') return `${(priceCny / 24).toFixed(2)} 元/月（两年折算）`;
  if (cycle === 'triennial') return `${(priceCny / 36).toFixed(2)} 元/月（三年折算）`;
  if (cycle === 'monthly') return `${priceCny} 元/月（实际月付）`;
  return '不适用（一次性总量）';
}
</script>

<template>
  <div v-if="plans.length > 0" class="ff-plan-table-wrap">
    <table class="ff-plan-table tabular-nums">
      <thead>
        <tr>
          <th>套餐名称</th>
          <th>付款周期</th>
          <th>实际付款</th>
          <th>折合参考</th>
          <th>名义流量</th>
          <th>重置周期</th>
          <th>名义每 GB</th>
          <th>资料状态</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="plan in plans" :key="plan.planId">
          <td><strong>{{ plan.name }}</strong></td>
          <td>{{ plan.billingLabel }}</td>
          <td>{{ plan.priceCny !== null ? `¥${plan.priceCny}` : '未知' }}</td>
          <td>{{ formatApproxMonthly(plan.priceCny, plan.billingCycle) }}</td>
          <td>{{ plan.trafficGb !== null ? `${plan.trafficGb} GB` : '未知（原表缺失）' }}</td>
          <td>{{ plan.resetLabel }}</td>
          <td>
            <template v-if="calcNominalPerGb(plan.priceCny, plan.trafficGb, plan.billingCycle, plan.resetCycle) !== null">
              {{ calcNominalPerGb(plan.priceCny, plan.trafficGb, plan.billingCycle, plan.resetCycle)?.toFixed(3) }} 元/GB
            </template>
            <template v-else>—</template>
          </td>
          <td>
            <span class="ff-badge" :class="plan.isHistorical ? 'ff-badge-muted' : 'ff-badge-amber'">
              {{ formatSourceStatusZh(plan.saleStatus) }}
            </span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
  <div v-else class="ff-empty-plan">
    当前资料未收录该品牌的完整多档价格表；已知基础套餐摘要请参见上方资料说明，本站不推算未提供的实际付款总额。
  </div>
</template>

<style scoped>
.ff-plan-table-wrap {
  overflow-x: auto;
  margin: 16px 0;
}
.ff-empty-plan {
  padding: 14px 16px;
  background: var(--ff-bg-page);
  border: 1px dashed var(--ff-border-strong);
  border-radius: var(--ff-radius-sm);
  color: var(--ff-text-secondary);
  font-size: 14px;
  margin: 14px 0;
}
</style>
