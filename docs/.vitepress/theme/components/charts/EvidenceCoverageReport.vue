<script setup lang="ts">
import { computed } from 'vue';
import { getBrandBySlug } from '../../utils/data';
import ReportFrame from './ReportFrame.vue';

const props = defineProps<{
  brandId: string;
}>();

const brand = computed(() => getBrandBySlug(props.brandId));
const cov = computed(() => brand.value?.evidenceCoverage);
</script>

<template>
  <ReportFrame
    v-if="brand && cov"
    :title="`${brand.name} 事实证据完整度核验清单`"
    :brand-name="brand.name"
    report-type="12 事实证据完整度报告"
    source-label="数据审计统计"
    :observed-at="brand.sourceMeta.updatedAt"
    limitations="证据完整度仅统计七项核查维度中已有书面来源记载的字段数，绝不代表品牌安全性、测速表现或服务可靠性评分。"
  >
    <div class="ff-ev-row">
      <div class="ff-lab-subpanel ff-ev-stat">
        <div class="ff-ev-num tabular-nums">{{ cov.documentedCount }} / {{ cov.denominator }}</div>
        <div class="ff-ev-lbl">已有书面来源记载维度</div>
      </div>
      <div class="ff-lab-subpanel ff-ev-stat">
        <div class="ff-ev-num tabular-nums">{{ cov.independentMeasuredCount }} / {{ cov.denominator }}</div>
        <div class="ff-ev-lbl">本站独立执行实测数</div>
      </div>
      <div class="ff-lab-subpanel ff-ev-stat">
        <div class="ff-ev-num" style="font-size: 16px;">{{ cov.statusLabel }}</div>
        <div class="ff-ev-lbl">当前档案状态</div>
      </div>
    </div>
  </ReportFrame>
</template>

<style scoped>
.ff-ev-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}
@media (max-width: 640px) {
  .ff-ev-row { grid-template-columns: 1fr; }
}
.ff-ev-num {
  font-size: 24px;
  font-weight: 800;
  color: var(--ff-brand-accent);
  line-height: 1.3;
}
.ff-ev-lbl {
  font-size: 12.5px;
  color: var(--ff-lab-muted);
  margin-top: 4px;
}
</style>
