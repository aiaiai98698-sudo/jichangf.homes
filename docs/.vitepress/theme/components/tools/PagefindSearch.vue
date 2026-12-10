<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { brandsData, plansData } from '../../utils/data';
import clientsData from '../../../../../data/clients.json';
import aiToolsData from '../../../../../data/ai-tools.json';
import freeResourcesData from '../../../../../data/free-resources.json';

interface SearchResultItem {
  url: string;
  title: string;
  excerpt: string;
  category: string;
}

const query = ref('');
const activeCategory = ref('全部');
const pagefindReady = ref(false);
const pagefindLoadError = ref(false);
const loading = ref(false);
const results = ref<SearchResultItem[]>([]);
const historyList = ref<string[]>([]);

let pfInstance: any = null;

const categories = [
  '全部',
  '机场品牌',
  '套餐价格',
  '品牌评测',
  '替代方案',
  '客户端',
  'AI工具',
  '免费资源',
  '网络知识',
  '故障问题',
];

const quickSamples = ['光速云', 'Roxi', '99元年付', '147元不限时', '机场替代', '换机场', 'Clash', 'Shadowrocket', 'ChatGPT', 'Antigravity', '免费SEO工具', 'IEPL', '节点超时'];

function classifyUrl(url: string, title: string): string {
  if (url.includes('/brands/')) return '机场品牌';
  if (url.includes('/pricing/')) return '套餐价格';
  if (url.includes('/reviews/')) return '品牌评测';
  if (url.includes('/switch/')) return '替代方案';
  if (url.includes('/clients/')) return '客户端';
  if (url.includes('/ai/')) return 'AI工具';
  if (url.includes('/resources/')) return '免费资源';
  if (url.includes('/network/')) return '网络知识';
  if (url.includes('/diagnostics/')) return '故障问题';
  if (title.includes('评测')) return '品牌评测';
  return '全站专题';
}

onMounted(async () => {
  try {
    const saved = localStorage.getItem('ff_search_history');
    if (saved) historyList.value = JSON.parse(saved);
  } catch {}

  try {
    // @ts-ignore - runtime asset generated post-build in /pagefind/pagefind.js
    const pfUrl = '/pagefind/pagefind.js';
    pfInstance = await import(/* @vite-ignore */ pfUrl);
    await pfInstance.options({ excerptLength: 24 });
    pagefindReady.value = true;
  } catch {
    pagefindLoadError.value = true;
  }

  const params = new URLSearchParams(window.location.search);
  const q = params.get('q');
  if (q) {
    query.value = q;
    await runSearch();
  }
});

// Structured instant lookup across brands, plans, clients, AI, free resources
const structuredMatches = computed(() => {
  const q = query.value.trim().toLowerCase();
  if (!q) return [];
  const hits: Array<{ type: string; label: string; detail: string; url: string }> = [];

  for (const b of brandsData) {
    if (b.name.toLowerCase().includes(q) || b.slug.includes(q) || b.entryPlanSummary.toLowerCase().includes(q)) {
      hits.push({
        type: '机场品牌',
        label: b.name,
        detail: b.entryPlanSummary,
        url: `/brands/${b.slug}/`,
      });
    }
  }
  for (const p of plansData) {
    const text = `${p.brandName} ${p.name} ${p.priceCny}元 ${p.billingLabel} ${p.trafficGb ?? ''}gb`.toLowerCase();
    if (text.includes(q) || (q.includes('99') && p.priceCny === 99) || (q.includes('147') && p.priceCny === 147)) {
      hits.push({
        type: '套餐价格',
        label: `${p.brandName} · ${p.name}`,
        detail: `¥${p.priceCny} · ${p.billingLabel} · ${p.trafficGb ?? '未知'}GB（${p.resetLabel}）`,
        url: `/brands/${p.brandId}/#pricing`,
      });
    }
  }
  for (const c of clientsData) {
    if (`${c.name} ${c.aliases} ${c.focus}`.toLowerCase().includes(q)) {
      hits.push({
        type: '客户端',
        label: c.name,
        detail: `${c.platforms.join('/')} · ${c.focus}`,
        url: `/clients/#${c.id}`,
      });
    }
  }
  for (const a of aiToolsData) {
    if (`${a.name} ${a.provider} ${a.category}`.toLowerCase().includes(q)) {
      hits.push({
        type: 'AI工具',
        label: a.name,
        detail: `${a.category} · ${a.provider}`,
        url: `/ai/#${a.id}`,
      });
    }
  }
  for (const r of freeResourcesData) {
    if (`${r.name} ${r.category} ${r.freeType}`.toLowerCase().includes(q)) {
      hits.push({
        type: '免费资源',
        label: r.name,
        detail: `${r.category} · ${r.freeType}`,
        url: `/resources/#${r.id}`,
      });
    }
  }
  return hits.slice(0, 12);
});

async function runSearch() {
  const q = query.value.trim();
  if (!q) {
    results.value = [];
    return;
  }
  if (!historyList.value.includes(q)) {
    historyList.value = [q, ...historyList.value].slice(0, 8);
    try { localStorage.setItem('ff_search_history', JSON.stringify(historyList.value)); } catch {}
  }

  if (!pfInstance) return;
  loading.value = true;
  try {
    const searchRes = await pfInstance.search(q);
    const loaded = await Promise.all(searchRes.results.slice(0, 30).map((r: any) => r.data()));
    results.value = loaded.map((d: any) => ({
      url: d.url,
      title: d.meta?.title || d.url,
      excerpt: d.excerpt || '',
      category: classifyUrl(d.url, d.meta?.title || ''),
    }));
  } finally {
    loading.value = false;
  }
}

const displayedResults = computed(() => {
  if (activeCategory.value === '全部') return results.value;
  return results.value.filter((r) => r.category === activeCategory.value);
});

function pickSample(term: string) {
  query.value = term;
  runSearch();
}

function clearHistory() {
  historyList.value = [];
  try { localStorage.removeItem('ff_search_history'); } catch {}
}
</script>

<template>
  <section class="ff-search-shell" aria-label="全站 Pagefind 搜索与结构化查询">
    <form class="ff-search-form" @submit.prevent="runSearch">
      <label for="ff-global-q" class="sr-only">搜索机场品牌、套餐价格、客户端、AI工具或故障问题</label>
      <input
        id="ff-global-q"
        v-model="query"
        type="search"
        placeholder="搜索：光速云、Roxi、99元年付、147元不限时、换机场、Clash、ChatGPT、IEPL..."
        class="ff-search-input"
      />
      <button type="submit" class="ff-btn ff-btn-primary">搜索全站</button>
    </form>

    <div class="ff-quick-tags">
      <span style="font-size: 12.5px; color: var(--ff-text-secondary); font-weight: 700;">常用检索验证词：</span>
      <button v-for="t in quickSamples" :key="t" type="button" class="ff-chip" @click="pickSample(t)">{{ t }}</button>
    </div>

    <div v-if="historyList.length > 0" class="ff-history-bar">
      <span style="font-size: 12px; color: var(--ff-text-secondary);">最近查询：</span>
      <button v-for="h in historyList" :key="h" type="button" class="ff-chip" @click="pickSample(h)">{{ h }}</button>
      <button type="button" class="ff-clear-btn" @click="clearHistory">清除历史</button>
    </div>

    <div class="ff-cat-tabs" role="tablist" aria-label="搜索结果分类筛选">
      <button
        v-for="cat in categories"
        :key="cat"
        type="button"
        role="tab"
        :aria-selected="activeCategory === cat"
        class="ff-tab-btn"
        :class="{ 'is-active': activeCategory === cat }"
        @click="activeCategory = cat"
      >
        {{ cat }}
      </button>
    </div>

    <!-- Structured matches -->
    <div v-if="structuredMatches.length > 0" class="ff-struct-hits">
      <h3 style="margin: 0 0 10px; font-size: 15px;">结构化数据库直达（{{ structuredMatches.length }} 条匹配）</h3>
      <div class="ff-struct-grid">
        <a v-for="(hit, idx) in structuredMatches" :key="idx" :href="hit.url" class="ff-folio-card ff-struct-item">
          <span class="ff-badge ff-badge-amber">{{ hit.type }}</span>
          <strong>{{ hit.label }}</strong>
          <span>{{ hit.detail }}</span>
        </a>
      </div>
    </div>

    <!-- Pagefind full-text results -->
    <div v-if="query.trim()" class="ff-pf-results">
      <div v-if="pagefindLoadError && structuredMatches.length === 0" class="ff-notice">
        当前处于开发预览态或未加载静态 Pagefind 索引；请运行构建命令生成 `pagefind` 索引后在静态预览中检索全文。
      </div>
      <div v-else-if="loading" class="ff-notice">正在检索站内中文全文索引...</div>
      <div v-else-if="pagefindReady && displayedResults.length === 0" class="ff-notice">
        全文索引中未找到「{{ query }}」在「{{ activeCategory }}」分类下的记录，请尝试切换分类或缩短关键词。
      </div>
      <div v-else-if="displayedResults.length > 0">
        <h3 style="margin: 0 0 12px; font-size: 15.5px;">Pagefind 全文检索结果（{{ displayedResults.length }} 篇）</h3>
        <article v-for="item in displayedResults" :key="item.url" class="ff-folio-card ff-pf-item">
          <div class="ff-pf-meta">
            <span class="ff-badge ff-badge-purple">{{ item.category }}</span>
            <span class="ff-pf-url">{{ item.url }}</span>
          </div>
          <h4 style="margin: 6px 0;"><a :href="item.url">{{ item.title }}</a></h4>
          <p class="ff-pf-excerpt" v-html="item.excerpt"></p>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
}
.ff-search-form {
  display: flex;
  gap: 10px;
  margin: 16px 0 12px;
}
@media (max-width: 540px) {
  .ff-search-form { flex-direction: column; }
}
.ff-search-input {
  flex: 1;
  padding: 11px 14px;
  border: 1.5px solid var(--ff-border-strong);
  border-radius: var(--ff-radius-sm);
  font-size: 15px;
  background: var(--ff-bg-content);
}
.ff-quick-tags, .ff-history-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-bottom: 10px;
}
.ff-chip {
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid var(--ff-border-subtle);
  background: var(--ff-bg-page);
  color: var(--ff-brand-primary);
  font-size: 12.5px;
  cursor: pointer;
}
.ff-chip:hover {
  background: var(--ff-bg-tint);
}
.ff-clear-btn {
  border: none;
  background: transparent;
  color: var(--ff-text-secondary);
  font-size: 12px;
  text-decoration: underline;
  cursor: pointer;
}
.ff-cat-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 14px 0 18px;
}
.ff-tab-btn {
  padding: 6px 12px;
  border-radius: var(--ff-radius-sm);
  border: 1px solid var(--ff-border-subtle);
  background: var(--ff-bg-content);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.ff-tab-btn.is-active {
  background: var(--ff-brand-primary);
  border-color: var(--ff-brand-primary);
  color: #FFFFFF;
}
.ff-struct-hits {
  margin-bottom: 22px;
}
.ff-struct-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}
@media (max-width: 820px) {
  .ff-struct-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 520px) {
  .ff-struct-grid { grid-template-columns: 1fr; }
}
.ff-struct-item {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 13px;
}
.ff-struct-item span:last-child {
  color: var(--ff-text-secondary);
  font-size: 12px;
}
.ff-pf-item {
  padding: 14px 16px;
  margin-bottom: 12px;
}
.ff-pf-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--ff-text-secondary);
}
.ff-pf-excerpt {
  margin: 0;
  font-size: 13.5px;
  color: var(--ff-text-secondary);
  line-height: 1.65;
}
.ff-pf-excerpt :deep(mark) {
  background: rgba(233, 163, 111, 0.35);
  color: var(--ff-text-primary);
  padding: 0 2px;
  border-radius: 2px;
}
.ff-notice {
  padding: 18px;
  background: var(--ff-bg-page);
  border: 1px dashed var(--ff-border-strong);
  border-radius: var(--ff-radius-md);
  color: var(--ff-text-secondary);
  font-size: 14px;
}
</style>
