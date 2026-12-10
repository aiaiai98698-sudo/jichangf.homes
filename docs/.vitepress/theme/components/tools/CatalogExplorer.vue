<script setup lang="ts">
import { ref, computed } from 'vue';
import clientsData from '../../../../../data/clients.json';
import aiToolsData from '../../../../../data/ai-tools.json';
import freeResourcesData from '../../../../../data/free-resources.json';

const props = defineProps<{
  kind: 'clients' | 'ai' | 'resources';
}>();

const search = ref('');
const selectedCategory = ref('all');

const categories = computed(() => {
  if (props.kind === 'clients') {
    return ['Windows', 'macOS', 'Android', 'iOS/iPadOS', 'Linux', 'OpenWrt'];
  }
  if (props.kind === 'ai') {
    return Array.from(new Set(aiToolsData.map((t) => t.category)));
  }
  return Array.from(new Set(freeResourcesData.map((r) => r.category)));
});

const items = computed(() => {
  const q = search.value.trim().toLowerCase();
  if (props.kind === 'clients') {
    return clientsData.filter((c) => {
      if (selectedCategory.value !== 'all' && !c.platforms.includes(selectedCategory.value)) return false;
      if (q) {
        const hay = [c.name, c.aliases, c.platformsRaw, c.focus, c.facts].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }
  if (props.kind === 'ai') {
    return aiToolsData.filter((t) => {
      if (selectedCategory.value !== 'all' && t.category !== selectedCategory.value) return false;
      if (q) {
        const hay = [t.name, t.provider, t.category, t.intro, t.limits].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }
  return freeResourcesData.filter((r) => {
    if (selectedCategory.value !== 'all' && r.category !== selectedCategory.value) return false;
    if (q) {
      const hay = [r.name, r.provider, r.category, r.freeType, r.intro, r.limits].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
});

function reset() {
  search.value = '';
  selectedCategory.value = 'all';
}
</script>

<template>
  <section class="ff-cat-explorer" :aria-label="kind + '知识库检索与列表'">
    <div class="ff-cat-bar">
      <div style="flex: 1; min-width: 220px;">
        <label :for="`cat-search-${kind}`" class="ff-cat-lbl">关键词检索</label>
        <input
          :id="`cat-search-${kind}`"
          v-model="search"
          type="search"
          :placeholder="kind === 'clients' ? '如 Clash、Shadowrocket、Mihomo' : (kind === 'ai' ? '如 ChatGPT、Antigravity、Claude' : '如 Speed Test、SEO、Pagefind')"
          class="ff-cat-input"
        />
      </div>
      <div style="min-width: 190px;">
        <label :for="`cat-filter-${kind}`" class="ff-cat-lbl">{{ kind === 'clients' ? '操作系统平台' : '分类筛选' }}</label>
        <select :id="`cat-filter-${kind}`" v-model="selectedCategory" class="ff-cat-input">
          <option value="all">全部（{{ kind === 'clients' ? 28 : (kind === 'ai' ? 45 : 48) }} 份档案）</option>
          <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
        </select>
      </div>
    </div>

    <div class="ff-cat-status">
      <span>共显示 <strong>{{ items.length }}</strong> 条完整收录档案</span>
      <button v-if="search || selectedCategory !== 'all'" type="button" class="ff-btn ff-btn-outline" style="padding: 4px 10px; font-size: 12px;" @click="reset">重置</button>
    </div>

    <div v-if="items.length === 0" class="ff-cat-empty">
      未命中相关档案，请更换关键词或重置分类筛选。
    </div>

    <!-- Clients view -->
    <div v-else-if="kind === 'clients'" class="ff-cat-grid">
      <article v-for="c in (items as typeof clientsData)" :key="c.id" :id="c.id" class="ff-folio-card ff-cat-card">
        <div class="ff-cat-top">
          <span class="ff-badge ff-badge-purple">{{ c.platforms.join(' · ') }}</span>
          <span class="ff-badge ff-badge-muted">C-{{ String(c.index).padStart(2, '0') }}</span>
        </div>
        <h3>{{ c.name }}</h3>
        <p class="ff-cat-focus">研究重点：{{ c.focus }}</p>
        <p class="ff-cat-desc">{{ c.facts }}</p>
        <div class="ff-cat-qa" v-if="c.qas.length">
          <strong>常见问题：</strong>{{ c.qas[0].question }} — {{ c.qas[0].answer }}
        </div>
        <div class="ff-cat-foot">
          <a :href="c.officialUrl" target="_blank" rel="noopener noreferrer">官方项目入口 ↗</a>
          <span>资料检查：2026-12-09</span>
        </div>
      </article>
    </div>

    <!-- AI Tools view -->
    <div v-else-if="kind === 'ai'" class="ff-cat-grid">
      <article v-for="t in (items as typeof aiToolsData)" :key="t.id" :id="t.id" class="ff-folio-card ff-cat-card">
        <div class="ff-cat-top">
          <span class="ff-badge ff-badge-purple">{{ t.category }}</span>
          <span class="ff-badge" :class="t.isHistorical ? 'ff-badge-muted' : 'ff-badge-amber'">{{ t.isHistorical ? '历史档案' : t.provider }}</span>
        </div>
        <h3>{{ t.name }}</h3>
        <p class="ff-cat-desc">{{ t.intro }}</p>
        <p class="ff-cat-limit"><strong>条件与限制：</strong>{{ t.limits }}</p>
        <div class="ff-cat-foot">
          <a :href="t.officialUrl" target="_blank" rel="noopener noreferrer">官方入口 ↗</a>
          <a v-if="t.canonicalEntityId !== t.id" href="/resources/#free-ai">关联免费版档案 →</a>
        </div>
      </article>
    </div>

    <!-- Free Resources view -->
    <div v-else class="ff-cat-grid">
      <article v-for="r in (items as typeof freeResourcesData)" :key="r.id" :id="r.id" class="ff-folio-card ff-cat-card">
        <div class="ff-cat-top">
          <span class="ff-badge ff-badge-purple">{{ r.category }}</span>
          <span class="ff-badge ff-badge-ok">{{ r.freeType }}</span>
        </div>
        <h3>{{ r.name }}</h3>
        <p class="ff-cat-focus">提供方：{{ r.provider }} · 平台：{{ r.platform }}</p>
        <p class="ff-cat-desc">{{ r.intro }}</p>
        <p class="ff-cat-limit"><strong>授权与限制：</strong>{{ r.limits }}</p>
        <div class="ff-cat-foot">
          <a :href="r.officialUrl" target="_blank" rel="noopener noreferrer">官方入口 ↗</a>
          <a v-if="r.linkedAiToolId" :href="`/ai/#${r.linkedAiToolId}`">查看 AI 工具规范档 →</a>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.ff-cat-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 14px;
  background: var(--ff-bg-page);
  border: 1px solid var(--ff-border-subtle);
  border-radius: var(--ff-radius-md);
  margin: 18px 0 10px;
}
.ff-cat-lbl {
  display: block;
  font-size: 12px;
  font-weight: 700;
  color: var(--ff-text-secondary);
  margin-bottom: 4px;
}
.ff-cat-input {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid var(--ff-border-strong);
  border-radius: var(--ff-radius-sm);
  background: var(--ff-bg-content);
  font-size: 14px;
}
.ff-cat-status {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
  font-size: 13px;
  color: var(--ff-text-secondary);
}
.ff-cat-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}
@media (max-width: 740px) {
  .ff-cat-grid { grid-template-columns: 1fr; }
}
.ff-cat-card {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.ff-cat-card h3 {
  margin: 2px 0 0;
  font-size: 16.5px;
  color: var(--ff-brand-primary);
}
.ff-cat-top {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.ff-cat-focus, .ff-cat-limit {
  margin: 0;
  font-size: 12.5px;
  color: var(--ff-text-secondary);
}
.ff-cat-desc {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.6;
  flex: 1;
}
.ff-cat-qa {
  font-size: 12.5px;
  background: var(--ff-bg-page);
  padding: 8px 10px;
  border-radius: var(--ff-radius-sm);
  color: var(--ff-text-secondary);
}
.ff-cat-foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--ff-border-subtle);
  font-size: 12.5px;
  font-weight: 600;
}
.ff-cat-empty {
  padding: 28px;
  text-align: center;
  border: 1px dashed var(--ff-border-strong);
  border-radius: var(--ff-radius-md);
  color: var(--ff-text-secondary);
}
</style>
