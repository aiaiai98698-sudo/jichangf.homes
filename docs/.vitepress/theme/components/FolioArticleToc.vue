<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue';
import { useRoute } from 'vitepress';

interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

const props = withDefaults(defineProps<{
  mode?: 'desktop' | 'mobile';
}>(), {
  mode: 'desktop',
});

const route = useRoute();
const headings = ref<TocItem[]>([]);
const activeId = ref('');
const readPercent = ref(0);
const mobileOpen = ref(false);

function collectHeadings() {
  if (typeof document === 'undefined') return;
  const docEl = document.querySelector('.vp-doc');
  if (!docEl) {
    headings.value = [];
    return;
  }
  const nodes = Array.from(docEl.querySelectorAll('h2, h3')) as HTMLElement[];
  const list: TocItem[] = [];
  for (const el of nodes) {
    // 只收集主文章 H2，以及非 FAQ/卡片内部的 H3，防止目录过长杂乱
    if (el.closest('.ff-cat-card, .ff-bcard, .ff-dual-card, .ff-tool-panel, .ff-tool-box')) continue;
    const id = el.id;
    const raw = (el.textContent || '').replace(/\u200B/g, '').replace(/\s*#\s*$/, '').trim();
    if (!id || !raw) continue;
    const level = el.tagName === 'H3' ? 3 : 2;
    list.push({ id, text: raw, level });
  }
  headings.value = list;
  if (list.length > 0 && !activeId.value) {
    activeId.value = list[0].id;
  }
}

function updateScroll() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const docEl = document.querySelector('.ff-article-surface') as HTMLElement | null;
  if (!docEl) return;
  const rect = docEl.getBoundingClientRect();
  const totalScrollable = Math.max(1, rect.height - window.innerHeight * 0.45);
  const scrolled = Math.max(0, -rect.top + 88);
  readPercent.value = Math.min(100, Math.max(0, Math.round((scrolled / totalScrollable) * 100)));

  let current = headings.value[0]?.id || '';
  for (const item of headings.value) {
    const target = document.getElementById(item.id);
    if (target) {
      const top = target.getBoundingClientRect().top;
      if (top <= 124) {
        current = item.id;
      }
    }
  }
  activeId.value = current;
}

function scrollToHeading(id: string) {
  if (typeof document === 'undefined') return;
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    activeId.value = id;
    mobileOpen.value = false;
  }
}

function scrollTop() {
  if (typeof window !== 'undefined') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

onMounted(async () => {
  await nextTick();
  collectHeadings();
  updateScroll();
  window.addEventListener('scroll', updateScroll, { passive: true });
});

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('scroll', updateScroll);
  }
});

watch(
  () => route.path,
  async () => {
    mobileOpen.value = false;
    activeId.value = '';
    await nextTick();
    setTimeout(() => {
      collectHeadings();
      updateScroll();
    }, 60);
  }
);
</script>

<template>
  <div v-if="headings.length >= 2" class="ff-toc-root" data-pagefind-ignore>
    <!-- 平板与移动端顶部折叠目录抽屉 (< 1180px) -->
    <div v-if="props.mode === 'mobile'" class="ff-toc-mobile">
      <button
        type="button"
        class="ff-toc-mobile-btn"
        :aria-expanded="mobileOpen"
        aria-controls="ff-mobile-toc-list"
        @click="mobileOpen = !mobileOpen"
      >
        <span class="ff-toc-mobile-title">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M2.5 4H13.5M2.5 8H10.5M2.5 12H12.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
          </svg>
          本页长文导航（{{ headings.length }} 节 · 阅读进度 {{ readPercent }}%）
        </span>
        <span class="ff-toc-toggle-txt">{{ mobileOpen ? '收起' : '展开目录' }}</span>
      </button>

      <nav v-if="mobileOpen" id="ff-mobile-toc-list" class="ff-toc-mobile-panel" aria-label="本页目录导航">
        <ul class="ff-toc-list">
          <li v-for="item in headings" :key="item.id" :class="{ 'is-h3': item.level === 3 }">
            <a
              :href="`#${item.id}`"
              :class="{ 'is-active': activeId === item.id }"
              @click.prevent="scrollToHeading(item.id)"
            >
              {{ item.text }}
            </a>
          </li>
        </ul>
      </nav>
    </div>

    <!-- 桌面端右侧悬浮目录 (>= 1180px) -->
    <aside v-if="props.mode === 'desktop'" class="ff-toc-desktop" aria-label="右侧悬浮文章目录">
      <div class="ff-toc-card ff-fold-corner">
        <div class="ff-toc-head">
          <span class="ff-toc-kicker">FOLIO GUIDE · 本页目录</span>
          <span class="ff-toc-pct tabular-nums">{{ readPercent }}%</span>
        </div>
        <div class="ff-toc-bar-track" aria-hidden="true">
          <div class="ff-toc-bar-fill" :style="{ width: readPercent + '%' }" />
        </div>
        <nav class="ff-toc-scroll" aria-label="章节快速跳转">
          <ul class="ff-toc-list">
            <li v-for="item in headings" :key="item.id" :class="{ 'is-h3': item.level === 3 }">
              <a
                :href="`#${item.id}`"
                :class="{ 'is-active': activeId === item.id }"
                @click.prevent="scrollToHeading(item.id)"
              >
                {{ item.text }}
              </a>
            </li>
          </ul>
        </nav>
        <div class="ff-toc-foot">
          <button type="button" class="ff-toc-top-btn" @click="scrollTop">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M7 11V3M7 3L3.5 6.5M7 3L10.5 6.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            返回顶部
          </button>
          <a href="/search/" class="ff-toc-search-link">站内检索</a>
        </div>
      </div>
    </aside>
  </div>
</template>

<style scoped>
.ff-toc-mobile {
  display: none;
  margin-bottom: 18px;
}

.ff-toc-desktop {
  display: block;
}

@media (max-width: 1179px) {
  .ff-toc-mobile {
    display: block;
  }
  .ff-toc-desktop {
    display: none;
  }
}

.ff-toc-mobile-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 11px 14px;
  background: var(--ff-bg-tint);
  border: 1px solid var(--ff-border-strong);
  border-radius: var(--ff-radius-md);
  color: var(--ff-brand-primary);
  font-size: 13.5px;
  font-weight: 700;
  cursor: pointer;
  text-align: left;
}

.ff-toc-mobile-title {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

.ff-toc-toggle-txt {
  flex-shrink: 0;
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--ff-bg-content);
}

.ff-toc-mobile-panel {
  margin-top: 8px;
  padding: 12px 14px;
  background: var(--ff-bg-content);
  border: 1px solid var(--ff-border-subtle);
  border-radius: var(--ff-radius-md);
  max-height: 55vh;
  overflow-y: auto;
}

.ff-toc-card {
  position: sticky;
  top: 88px;
  background: var(--ff-bg-content);
  border: 1px solid var(--ff-border-subtle);
  border-radius: var(--ff-radius-md);
  padding: 16px;
  box-shadow: var(--ff-shadow-card);
}

.ff-toc-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}

.ff-toc-kicker {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: var(--ff-brand-primary);
}

.ff-toc-pct {
  font-size: 12px;
  font-weight: 700;
  color: var(--ff-brand-accent-dark);
}

.ff-toc-bar-track {
  width: 100%;
  height: 4px;
  border-radius: 999px;
  background: var(--ff-bg-tint);
  overflow: hidden;
  margin-bottom: 12px;
}

.ff-toc-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--ff-brand-primary), var(--ff-brand-accent));
  transition: width 0.12s ease;
}

.ff-toc-scroll {
  max-height: calc(100vh - 240px);
  overflow-y: auto;
  padding-right: 4px;
}

.ff-toc-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.ff-toc-list li.is-h3 {
  padding-left: 12px;
}

.ff-toc-list a {
  display: block;
  padding: 4px 8px;
  border-left: 2px solid transparent;
  border-radius: 0 4px 4px 0;
  font-size: 12.5px;
  line-height: 1.45;
  color: var(--ff-text-secondary);
}

.ff-toc-list li.is-h3 a {
  font-size: 12px;
}

.ff-toc-list a:hover {
  color: var(--ff-brand-primary);
  background: var(--ff-bg-page);
}

.ff-toc-list a.is-active {
  color: var(--ff-brand-primary);
  font-weight: 700;
  border-left-color: var(--ff-brand-accent);
  background: var(--ff-bg-tint);
}

.ff-toc-foot {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid var(--ff-border-subtle);
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
}

.ff-toc-top-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: none;
  background: transparent;
  padding: 2px 4px;
  color: var(--ff-brand-primary);
  font-weight: 600;
  cursor: pointer;
}

.ff-toc-search-link {
  color: var(--ff-text-secondary);
  font-weight: 600;
}
</style>
