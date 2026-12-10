<script setup lang="ts">
import { computed, onMounted, watch, nextTick } from 'vue';
import { useData, useRoute } from 'vitepress';
import FolioHeader from './components/FolioHeader.vue';
import FolioFooter from './components/FolioFooter.vue';
import FolioArticleToc from './components/FolioArticleToc.vue';
import { BREADCRUMB_LABEL_MAP } from '../../../config/site';
import { formatDateZh, formatSourceStatusZh } from './utils/data';

const { frontmatter, page } = useData();
const route = useRoute();

function enhanceCodeBlocks() {
  if (typeof document === 'undefined') return;
  const blocks = document.querySelectorAll('.vp-doc pre');
  blocks.forEach((pre) => {
    const el = pre as HTMLElement;
    if (el.dataset.copyEnhanced === '1') return;
    el.dataset.copyEnhanced = '1';
    el.style.position = 'relative';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ff-copy-btn';
    btn.textContent = '复制代码';
    btn.setAttribute('aria-label', '复制代码片段');

    btn.addEventListener('click', async () => {
      const codeEl = el.querySelector('code');
      const raw = (codeEl?.textContent || el.textContent || '').trim();
      try {
        await navigator.clipboard.writeText(raw);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = raw;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      btn.textContent = '已复制 ✓';
      btn.classList.add('is-copied');
      setTimeout(() => {
        btn.textContent = '复制代码';
        btn.classList.remove('is-copied');
      }, 1800);
    });

    el.appendChild(btn);
  });
}

onMounted(async () => {
  await nextTick();
  enhanceCodeBlocks();
});

watch(
  () => route.path,
  async () => {
    await nextTick();
    setTimeout(enhanceCodeBlocks, 60);
  }
);

const isHome = computed(() => frontmatter.value.layout === 'home' || route.path === '/');
const isNotFound = computed(() => page.value.isNotFound);

const breadcrumbs = computed(() => {
  if (isHome.value || isNotFound.value) return [];
  const path = (route.path || '/').replace(/index\.html$/, '');
  const parts = path.split('/').filter(Boolean);
  const items: Array<{ text: string; href: string }> = [{ text: '首页', href: '/' }];
  let acc = '';
  parts.forEach((p, idx) => {
    acc += '/' + p;
    const isLast = idx === parts.length - 1;
    const label = isLast && frontmatter.value.shortTitle
      ? frontmatter.value.shortTitle
      : (BREADCRUMB_LABEL_MAP[p] || frontmatter.value.brandName || p);
    items.push({ text: label, href: acc + '/' });
  });
  return items;
});
</script>

<template>
  <div class="ff-app">
    <FolioHeader />

    <main id="main-content" :data-pagefind-body="!isNotFound ? '' : null">
      <div v-if="isNotFound" data-pagefind-ignore class="ff-container ff-page-shell">
        <div class="ff-article-surface" style="text-align: center; padding: 64px 24px;">
          <span class="ff-badge ff-badge-amber">HTTP 404 · 页面未找到</span>
          <h1 style="margin-top: 16px; color: var(--ff-brand-primary);">此页尚未翻开或路径已变更</h1>
          <p style="max-width: 540px; margin: 12px auto 24px; color: var(--ff-text-secondary);">
            您访问的页面不存在或尚未创建。请使用站内中文全文检索，或从首页、品牌数据库与 HTML 网站地图继续浏览。
          </p>
          <div style="display: flex; flex-wrap: wrap; gap: 12px; justify-content: center;">
            <a href="/" class="ff-btn ff-btn-primary">返回机场翻首页</a>
            <a href="/search/" class="ff-btn ff-btn-outline">打开站内搜索</a>
            <a href="/brands/" class="ff-btn ff-btn-outline">浏览 34 家品牌数据库</a>
          </div>
        </div>
      </div>

      <div v-else-if="isHome">
        <Content />
      </div>

      <div v-else class="ff-container ff-page-shell ff-article-grid">
        <article class="ff-article-surface vp-doc">
          <nav v-if="breadcrumbs.length > 0" class="ff-breadcrumb" aria-label="面包屑导航">
            <template v-for="(bc, idx) in breadcrumbs" :key="bc.href">
              <span v-if="idx > 0" aria-hidden="true">/</span>
              <a v-if="idx < breadcrumbs.length - 1" :href="bc.href">{{ bc.text }}</a>
              <span v-else aria-current="page">{{ bc.text }}</span>
            </template>
          </nav>

          <div v-if="frontmatter.updatedAt || frontmatter.sourceStatus" class="ff-meta-bar">
            <span v-if="frontmatter.categoryLabel" class="ff-badge ff-badge-purple">{{ frontmatter.categoryLabel }}</span>
            <span v-if="frontmatter.sourceStatus" class="ff-badge ff-badge-amber">{{ formatSourceStatusZh(frontmatter.sourceStatus) }}</span>
            <span v-if="frontmatter.publishedAt">发布日期：{{ formatDateZh(frontmatter.publishedAt) }}</span>
            <span v-if="frontmatter.updatedAt">核对更新：{{ formatDateZh(frontmatter.updatedAt) }}</span>
            <span v-if="frontmatter.sourceLabel">资料口径：{{ frontmatter.sourceLabel }}</span>
          </div>

          <FolioArticleToc mode="mobile" class="ff-toc-slot-mobile" />

          <Content />
        </article>

        <FolioArticleToc mode="desktop" class="ff-toc-slot-desktop" />
      </div>
    </main>

    <FolioFooter />
  </div>
</template>
