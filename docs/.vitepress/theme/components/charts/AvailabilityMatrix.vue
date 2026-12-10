<script setup lang="ts">
import { computed } from 'vue';
import { getBrandBySlug } from '../../utils/data';
import ReportFrame from './ReportFrame.vue';

const props = defineProps<{
  brandId: string;
}>();

const brand = computed(() => getBrandBySlug(props.brandId));
const notes = computed(() => brand.value?.aiStreamingNotes || []);
</script>

<template>
  <ReportFrame
    v-if="brand && notes.length > 0"
    :title="`${brand.name} AI 与流媒体资料可用性矩阵`"
    :brand-name="brand.name"
    report-type="02 平台可用性资料矩阵"
    source-label="品牌资料记载 · 未独立实测"
    observed-at="2026-12-09"
    limitations="以下项均为原始品牌清单中的文字声明，未进行跨地区账号或 4K 播放实测；标注“视节点而定”表示取决于具体落地节点与平台风控。"
  >
    <div class="ff-avail-grid">
      <div v-for="item in notes" :key="item.service" class="ff-lab-subpanel ff-avail-card">
        <div class="ff-avail-name">{{ item.service }}</div>
        <div class="ff-avail-state">
          <span
            class="ff-dot"
            :style="{ background: item.status === 'vendor_reported_supported' ? '#E7B96B' : '#A0AABC' }"
          />
          <span>{{ item.status === 'vendor_reported_supported' ? '品牌资料宣称支持（待实测）' : '品牌资料标注视节点而定' }}</span>
        </div>
      </div>
    </div>
  </ReportFrame>

  <div v-else class="ff-avail-empty">
    <strong>AI 与流媒体资料状态：</strong>原资料未提供 {{ brand?.name || brandId }} 的逐项平台支持清单，保留未知状态。
  </div>
</template>

<style scoped>
.ff-avail-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}
@media (max-width: 720px) {
  .ff-avail-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 440px) {
  .ff-avail-grid { grid-template-columns: 1fr; }
}
.ff-avail-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.ff-avail-name {
  font-size: 14.5px;
  font-weight: 700;
  color: var(--ff-lab-text);
}
.ff-avail-state {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 12px;
  color: var(--ff-lab-muted);
}
.ff-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}
.ff-avail-empty {
  padding: 14px 16px;
  background: var(--ff-bg-page);
  border: 1px solid var(--ff-border-subtle);
  border-radius: var(--ff-radius-sm);
  font-size: 13.5px;
  color: var(--ff-text-secondary);
  margin: 16px 0;
}
</style>
