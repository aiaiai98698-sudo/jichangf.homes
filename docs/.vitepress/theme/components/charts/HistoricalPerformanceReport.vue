<script setup lang="ts">
import { computed } from 'vue';
import { getBrandBySlug } from '../../utils/data';
import ReportFrame from './ReportFrame.vue';

const props = defineProps<{
  brandId: string;
}>();

const brand = computed(() => getBrandBySlug(props.brandId));
const speed = computed(() => brand.value?.historicalSpeed || null);
const maxMbps = computed(() => {
  if (!speed.value?.rows.length) return 100;
  return Math.max(...speed.value.rows.map((r) => r.downloadMbps || 0), 100);
});
</script>

<template>
  <ReportFrame
    v-if="brand && speed"
    :title="`${brand.name} 历史性能文字记录整理（非本站实测）`"
    :brand-name="brand.name"
    report-type="09 历史性能资料报告"
    source-label="原始文字记录 · 尚未独立实测"
    :observed-at="speed.observedAt"
    :limitations="`${speed.note}。仅反映原档案记载的非晚高峰单次参考值，不代表全天候表现或长期稳定性。`"
  >
    <div class="ff-lab-subpanel" style="margin-bottom: 14px;">
      <p style="margin: 0 0 10px; font-size: 13px; color: var(--ff-lab-muted);">
        下载吞吐量参考（Mbps · 零基线条形图 · 非晚高峰文字记录）与延迟独立数值（ms）：
      </p>
      <svg
        width="680"
        :height="Math.max(160, speed.rows.length * 42 + 24)"
        :viewBox="`0 0 680 ${Math.max(160, speed.rows.length * 42 + 24)}`"
        role="img"
        :aria-label="`${brand.name} 历史下载速度与延迟对照图`"
        style="width: 100%; height: auto; display: block;"
      >
        <g v-for="(row, idx) in speed.rows" :key="row.region" :transform="`translate(0, ${idx * 42 + 10})`">
          <text x="6" y="21" fill="#F1F5F9" font-size="13" font-weight="600">{{ row.region }}</text>
          <rect x="82" y="7" width="420" height="20" rx="4" fill="#1E2B40" stroke="#334155" stroke-width="1" />
          <rect
            v-if="row.downloadMbps !== null"
            x="82"
            y="7"
            :width="Math.max(8, Math.round((row.downloadMbps / maxMbps) * 420))"
            height="20"
            rx="4"
            fill="#8CA9D6"
          />
          <text x="514" y="21" fill="#F1F5F9" font-size="12.5" font-weight="700" font-family="ui-monospace, monospace">
            {{ row.downloadMbps !== null ? `${row.downloadMbps} Mbps` : '未知' }} · {{ row.latencyMs !== null ? `${row.latencyMs} ms` : '未知' }}
          </text>
        </g>
      </svg>
    </div>

    <div style="overflow-x: auto;">
      <table class="ff-lab-table tabular-nums">
        <thead>
          <tr>
            <th>记录地区</th>
            <th>历史记录延迟 (ms)</th>
            <th>历史记录下载 (Mbps)</th>
            <th>测试时段 / 来源属性</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in speed.rows" :key="row.region">
            <td>{{ row.region }}</td>
            <td>{{ row.latencyMs !== null ? `${row.latencyMs} ms` : '未知' }}</td>
            <td>{{ row.downloadMbps !== null ? `${row.downloadMbps} Mbps` : '未知' }}</td>
            <td>非晚高峰历史文字记录（无原始截图）</td>
          </tr>
        </tbody>
      </table>
    </div>
  </ReportFrame>

  <div v-else class="ff-empty-report">
    <strong>性能测试状态：</strong>当前资料中未提供 {{ brand?.name || brandId }} 的逐地区性能数据，本站亦未执行独立实测，故不绘制测速图。
  </div>
</template>

<style scoped>
.ff-lab-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13.5px;
  color: var(--ff-lab-text);
}
.ff-lab-table th, .ff-lab-table td {
  padding: 9px 12px;
  border: 1px solid var(--ff-lab-border);
  text-align: left;
  white-space: nowrap;
}
.ff-lab-table th {
  background: var(--ff-lab-panel-alt);
  color: var(--ff-brand-accent);
}
.ff-empty-report {
  padding: 14px 16px;
  background: var(--ff-bg-page);
  border: 1px solid var(--ff-border-subtle);
  border-radius: var(--ff-radius-sm);
  font-size: 13.5px;
  color: var(--ff-text-secondary);
  margin: 16px 0;
}
</style>
