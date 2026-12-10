<script setup lang="ts">
import { SITE_CONFIG } from '../../../../../config/site';

withDefaults(defineProps<{
  title: string;
  brandName?: string;
  reportType: string;
  sourceLabel: string;
  observedAt?: string;
  limitations: string;
}>(), {
  brandName: '全站研究',
  observedAt: '2026-12-10',
});
</script>

<template>
  <figure class="ff-lab-panel" role="group" :aria-label="title">
    <div class="ff-rf-head">
      <div>
        <div class="ff-rf-kicker">
          <span>{{ brandName }}</span>
          <span>·</span>
          <span>{{ reportType }}</span>
        </div>
        <h3 class="ff-rf-title">{{ title }}</h3>
      </div>
      <div class="ff-rf-tags">
        <span class="ff-rf-pill">{{ sourceLabel }}</span>
        <span class="ff-rf-pill">资料日期：{{ observedAt }}</span>
      </div>
    </div>

    <div class="ff-rf-body">
      <slot />
    </div>

    <figcaption class="ff-rf-foot">
      <p style="margin: 0 0 6px;"><strong>口径与局限：</strong>{{ limitations }}</p>
      <div class="ff-lab-watermark">{{ SITE_CONFIG.watermarkText }}</div>
    </figcaption>
  </figure>
</template>

<style scoped>
.ff-rf-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--ff-lab-border);
  margin-bottom: 16px;
}
.ff-rf-kicker {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 12px;
  color: var(--ff-brand-accent);
  font-weight: 700;
  margin-bottom: 4px;
}
.ff-rf-title {
  margin: 0;
  font-size: 17px;
  color: var(--ff-lab-text);
  line-height: 1.4;
}
.ff-rf-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.ff-rf-pill {
  font-size: 11.5px;
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--ff-lab-panel);
  border: 1px solid var(--ff-lab-border);
  color: var(--ff-lab-muted);
}
.ff-rf-foot {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--ff-lab-border);
  font-size: 12.5px;
  color: var(--ff-lab-muted);
  line-height: 1.6;
}
</style>
