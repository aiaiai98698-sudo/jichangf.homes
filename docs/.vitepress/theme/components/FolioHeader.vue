<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue';
import { useRoute, useRouter } from 'vitepress';
import { PRIMARY_NAV } from '../../../../config/site';
import { brandsData } from '../utils/data';

const route = useRoute();
const router = useRouter();
const mobileOpen = ref(false);
const expandedGroup = ref<string | null>(null);
const openDesktopGroup = ref<string | null>(null);

// 快捷搜索弹窗（支持 / 与 Cmd+K / Ctrl+K）
const quickSearchOpen = ref(false);
const quickQuery = ref('');
const quickInputRef = ref<HTMLInputElement | null>(null);

const currentPath = computed(() => route.path || '/');

const quickBrandHits = computed(() => {
  const q = quickQuery.value.trim().toLowerCase();
  if (!q) return brandsData.slice(0, 6);
  return brandsData
    .filter((b) => `${b.name} ${b.slug} ${b.entryPlanSummary} ${b.networkSummary}`.toLowerCase().includes(q))
    .slice(0, 6);
});

function isGroupActive(link: string) {
  return currentPath.value.startsWith(link);
}

function toggleAccordion(text: string) {
  expandedGroup.value = expandedGroup.value === text ? null : text;
}

function closeMobile() {
  mobileOpen.value = false;
}

async function openQuickSearch() {
  quickSearchOpen.value = true;
  await nextTick();
  quickInputRef.value?.focus();
}

function closeQuickSearch() {
  quickSearchOpen.value = false;
}

function submitQuickSearch() {
  const q = quickQuery.value.trim();
  quickSearchOpen.value = false;
  router.go(q ? `/search/?q=${encodeURIComponent(q)}` : '/search/');
}

function handleGlobalKeydown(e: KeyboardEvent) {
  const tag = (e.target as HTMLElement | null)?.tagName;
  const isEditing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target as HTMLElement | null)?.isContentEditable;

  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (quickSearchOpen.value) closeQuickSearch();
    else openQuickSearch();
    return;
  }
  if (e.key === '/' && !isEditing && !quickSearchOpen.value) {
    e.preventDefault();
    openQuickSearch();
    return;
  }
  if (e.key === 'Escape' && quickSearchOpen.value) {
    closeQuickSearch();
  }
}

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', handleGlobalKeydown);
  }
});

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', handleGlobalKeydown);
  }
});
</script>

<template>
  <header class="ff-header">
    <div class="ff-container ff-header-inner">
      <a href="/" class="ff-brand-link" aria-label="机场翻 JichangF 首页">
        <img
          src="/brand/logo.svg"
          alt="机场翻 JichangF"
          width="172"
          height="36"
          class="ff-logo-desktop"
        />
        <img
          src="/brand/mobile-logo.svg"
          alt="机场翻 JichangF"
          width="148"
          height="36"
          class="ff-logo-mobile"
        />
      </a>

      <nav class="ff-nav" aria-label="主导航">
        <div
          v-for="group in PRIMARY_NAV"
          :key="group.text"
          class="ff-nav-group"
          :class="{ 'is-open': openDesktopGroup === group.text }"
          @mouseenter="openDesktopGroup = group.text"
          @mouseleave="openDesktopGroup = null"
        >
          <a
            :href="group.link"
            class="ff-nav-trigger"
            :class="{ 'is-active': isGroupActive(group.link) }"
            :aria-expanded="openDesktopGroup === group.text"
          >
            <span>{{ group.text }}</span>
            <svg class="ff-nav-chevron" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </a>

          <div class="ff-dropdown-bridge" role="region" :aria-label="group.text + '子栏目'">
            <div class="ff-dropdown-panel">
              <div class="ff-dropdown-kicker">{{ group.desc }}</div>
              <a
                v-for="item in group.items"
                :key="item.link"
                :href="item.link"
                class="ff-dropdown-item"
                @click="openDesktopGroup = null"
              >
                <span class="ff-dropdown-title">{{ item.text }}</span>
                <span v-if="item.desc" class="ff-dropdown-desc">{{ item.desc }}</span>
              </a>
            </div>
          </div>
        </div>
      </nav>

      <div class="ff-header-actions">
        <button
          type="button"
          class="ff-search-btn"
          aria-label="打开全站快捷搜索（快捷键 / 或 Cmd+K）"
          @click="openQuickSearch"
        >
          <svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <circle cx="9" cy="9" r="6" stroke="currentColor" stroke-width="1.8"/>
            <path d="M13.5 13.5L17.5 17.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
          </svg>
          <span>全站搜索</span>
          <kbd class="ff-kbd">⌘K</kbd>
        </button>

        <button
          type="button"
          class="ff-mobile-toggle"
          :aria-expanded="mobileOpen"
          aria-controls="ff-mobile-drawer"
          aria-label="展开或收起导航菜单"
          @click="mobileOpen = !mobileOpen"
        >
          <svg v-if="!mobileOpen" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M3 5H17M3 10H17M3 15H17" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
          </svg>
          <svg v-else width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M5 5L15 15M15 5L5 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
          </svg>
        </button>
      </div>
    </div>

    <div v-if="mobileOpen" id="ff-mobile-drawer" class="ff-mobile-drawer">
      <div v-for="group in PRIMARY_NAV" :key="group.text" class="ff-mobile-group">
        <div class="ff-mobile-group-head">
          <a :href="group.link" class="ff-mobile-group-link" @click="closeMobile">{{ group.text }}</a>
          <button
            type="button"
            class="ff-mobile-acc-btn"
            :aria-expanded="expandedGroup === group.text"
            @click="toggleAccordion(group.text)"
          >
            {{ expandedGroup === group.text ? '收起' : '展开' }}
          </button>
        </div>
        <div v-if="expandedGroup === group.text" class="ff-mobile-sublist">
          <a
            v-for="item in group.items"
            :key="item.link"
            :href="item.link"
            class="ff-mobile-sublink"
            @click="closeMobile"
          >
            {{ item.text }}
          </a>
        </div>
      </div>
    </div>

    <!-- 快捷搜索弹窗 -->
    <div v-if="quickSearchOpen" class="ff-qsearch-backdrop" role="dialog" aria-modal="true" aria-label="快捷站内搜索" @click.self="closeQuickSearch">
      <div class="ff-qsearch-modal">
        <form class="ff-qsearch-form" @submit.prevent="submitQuickSearch">
          <input
            ref="quickInputRef"
            v-model="quickQuery"
            type="search"
            placeholder="输入品牌名、价格（如 99）、客户端或故障关键词，按回车进入全站全文检索..."
            class="ff-qsearch-input"
          />
          <button type="submit" class="ff-btn ff-btn-primary">全文检索</button>
          <button type="button" class="ff-btn ff-btn-outline" @click="closeQuickSearch">ESC</button>
        </form>

        <div class="ff-qsearch-list">
          <div class="ff-qsearch-sec-title">
            {{ quickQuery.trim() ? '品牌档案快速直达' : '重点推荐快速直达（或按回车使用 Pagefind 检索全文）' }}
          </div>
          <a
            v-for="b in quickBrandHits"
            :key="b.slug"
            :href="`/brands/${b.slug}/`"
            class="ff-qsearch-item"
            @click="closeQuickSearch"
          >
            <strong>#{{ String(b.commercialOrder).padStart(2, '0') }} {{ b.name }}</strong>
            <span>{{ b.entryPlanSummary }}</span>
          </a>
        </div>
      </div>
    </div>
  </header>
</template>
