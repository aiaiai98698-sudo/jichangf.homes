<script setup lang="ts">
import { computed } from 'vue';
import { getAffiliateByBrand, formatSourceStatusZh } from '../utils/data';

const props = withDefaults(defineProps<{
  brandId: string;
  compact?: boolean;
  label?: string;
}>(), {
  compact: false,
  label: '前往官网注册（含推广入口）',
});

const entry = computed(() => getAffiliateByBrand(props.brandId));
const isEnabled = computed(() => Boolean(entry.value && entry.value.activeUrl));
</script>

<template>
  <div v-if="entry" class="ff-cta-box" :class="{ 'is-compact': compact, 'is-disabled': !isEnabled }">
    <template v-if="isEnabled">
      <div class="ff-cta-row">
        <a
          :href="entry.activeUrl!"
          target="_blank"
          rel="nofollow sponsored noopener"
          class="ff-btn ff-btn-accent"
        >
          <span>{{ label }}</span>
          <span aria-hidden="true">↗</span>
        </a>
        <span class="ff-badge ff-badge-purple">{{ formatSourceStatusZh(entry.status) }}</span>
      </div>
      <p class="ff-cta-disclosure">
        推广披露：{{ entry.disclosure }}本站独立评测与价格计算口径不受推广佣金影响，购买前请核实当前页面条款与支付金额。
      </p>
    </template>

    <template v-else>
      <div class="ff-cta-row">
        <span class="ff-badge ff-badge-muted">{{ formatSourceStatusZh(entry.status) }}</span>
      </div>
      <p class="ff-cta-disclosure">
        入口说明：{{ entry.note }}。为保证数据准确性，本站暂不展示该品牌的直达注册按钮。
      </p>
    </template>
  </div>
</template>

<style scoped>
.ff-cta-box {
  background: var(--ff-bg-tint);
  border: 1px solid var(--ff-border-strong);
  border-radius: var(--ff-radius-md);
  padding: 16px 18px;
  margin: 18px 0;
}
.ff-cta-box.is-compact {
  padding: 12px 14px;
  margin: 12px 0 0;
}
.ff-cta-box.is-disabled {
  background: #F6F4EF;
  border-color: var(--ff-border-subtle);
}
.ff-cta-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
.ff-cta-disclosure {
  margin: 10px 0 0;
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--ff-text-secondary);
}
</style>
