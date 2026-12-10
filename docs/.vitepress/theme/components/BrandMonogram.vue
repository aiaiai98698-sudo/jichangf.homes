<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(defineProps<{
  name: string;
  order?: number;
  size?: number;
  variant?: 'purple' | 'amber' | 'dark' | 'muted';
}>(), {
  order: 0,
  size: 48,
  variant: 'purple',
});

const glyph = computed(() => {
  const clean = props.name.replace(/\s+/g, '');
  if (/^[A-Za-z0-9]/.test(clean)) {
    return clean.slice(0, 2).toUpperCase();
  }
  return clean.slice(0, 1);
});

const palette = computed(() => {
  switch (props.variant) {
    case 'amber':
      return { bg: '#E9A36F', fg: '#292536', fold: '#433568' };
    case 'dark':
      return { bg: '#101827', fg: '#F1F5F9', fold: '#E9A36F' };
    case 'muted':
      return { bg: '#EFECE6', fg: '#5B5368', fold: '#C9BED4' };
    default:
      return { bg: '#433568', fg: '#FCFAF6', fold: '#E9A36F' };
  }
});
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 48 48"
    fill="none"
    role="img"
    :aria-label="name + ' 品牌文字标识'"
    style="flex-shrink: 0; display: inline-block;"
  >
    <rect x="1" y="1" width="46" height="46" rx="10" :fill="palette.bg" />
    <path d="M34 1H38C42.9706 1 47 5.02944 47 10V14L34 1Z" :fill="palette.fold" />
    <text
      x="23"
      y="30"
      text-anchor="middle"
      :fill="palette.fg"
      font-family="'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif"
      :font-size="glyph.length > 1 ? 16 : 19"
      font-weight="700"
    >
      {{ glyph }}
    </text>
  </svg>
</template>
