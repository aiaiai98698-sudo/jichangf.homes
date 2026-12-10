import { defineConfig, type HeadConfig } from 'vitepress';
import { SITE_CONFIG, BREADCRUMB_LABEL_MAP } from '../../config/site';

function buildCanonicalUrl(relativePath: string): string {
  let clean = relativePath.replace(/index\.md$/, '').replace(/\.md$/, '');
  if (!clean) return `${SITE_CONFIG.domain}/`;
  if (!clean.startsWith('/')) clean = '/' + clean;
  if (!clean.endsWith('/')) clean += '/';
  return `${SITE_CONFIG.domain}${clean}`;
}

export default defineConfig({
  lang: SITE_CONFIG.language,
  outDir: process.env.VP_OUT_DIR || undefined,
  title: SITE_CONFIG.brandFull,
  titleTemplate: `:title｜${SITE_CONFIG.brandZh}`,
  description:
    '机场翻提供机场推荐、品牌深度评测、套餐价格比较、机场替代方案、客户端知识、网络技术、AI工具及免费资源分享，以真实资料帮助用户了解网络服务和消费条件。',
  cleanUrls: true,
  lastUpdated: false,
  appearance: false,
  sitemap: undefined, // 由 scripts/postbuild.mjs 统一按 indexable 与真实时间戳生成
  vite: {
    define: {
      'process.env.SITE_INDEXABLE': JSON.stringify(process.env.SITE_INDEXABLE ?? ''),
      'process.env.INDEXABLE': JSON.stringify(process.env.INDEXABLE ?? ''),
    },
  },

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/brand/favicon.svg' }],
    ['meta', { name: 'theme-color', content: SITE_CONFIG.themeTokens.brandPrimary }],
    ['meta', { property: 'og:site_name', content: SITE_CONFIG.brandFull }],
    ['meta', { property: 'og:locale', content: 'zh_CN' }],
    ...(process.env.SITE_VERIFY_GOOGLE
      ? [['meta', { name: 'google-site-verification', content: process.env.SITE_VERIFY_GOOGLE }] as HeadConfig]
      : []),
    ...(process.env.SITE_VERIFY_BING
      ? [['meta', { name: 'msvalidate.01', content: process.env.SITE_VERIFY_BING }] as HeadConfig]
      : []),
    ...(process.env.SITE_VERIFY_BAIDU
      ? [['meta', { name: 'baidu-site-verification', content: process.env.SITE_VERIFY_BAIDU }] as HeadConfig]
      : []),
    ...(process.env.SITE_VERIFY_SHENMA
      ? [['meta', { name: 'shenma-site-verification', content: process.env.SITE_VERIFY_SHENMA }] as HeadConfig]
      : []),
  ],

  markdown: {
    linkify: false, // 防止 CJK 标点紧贴 URL 被自动 linkify 吞字
    config(md) {
      const defaultRender =
        md.renderer.rules.link_open ||
        function (tokens, idx, options, _env, self) {
          return self.renderToken(tokens, idx, options);
        };
      md.renderer.rules.link_open = function (tokens, idx, options, env, self) {
        const hrefIdx = tokens[idx].attrIndex('href');
        const href = hrefIdx >= 0 ? tokens[idx].attrs![hrefIdx][1] : '';
        if (/^https?:\/\//i.test(href) && !href.startsWith(SITE_CONFIG.domain)) {
          tokens[idx].attrSet('target', '_blank');
          const relIdx = tokens[idx].attrIndex('rel');
          if (relIdx < 0) {
            tokens[idx].attrSet('rel', 'noopener noreferrer');
          }
        }
        return defaultRender(tokens, idx, options, env, self);
      };
    },
  },

  transformHead(context) {
    const heads: HeadConfig[] = [];
    const { pageData } = context;
    const fm = pageData.frontmatter || {};
    const is404 = pageData.relativePath === '404.md';
    const canonical = buildCanonicalUrl(pageData.relativePath);
    const pageTitle = fm.seoTitle || pageData.title || SITE_CONFIG.brandFull;
    const pageDesc =
      fm.description ||
      pageData.description ||
      '机场翻提供机场推荐、品牌评测、套餐价格比较与换机场决策指南。';
    const publishedAt = fm.publishedAt || '2026-12-10';
    const updatedAt = fm.updatedAt || '2026-12-10';

    // 生产默认允许规范内容页收录（404 与 /search/ 恒输出 noindex,nofollow）；传 SITE_INDEXABLE=false 时整站锁定 noindex
    const allowIndex = SITE_CONFIG.indexable && !is404 && fm.noindex !== true;
    heads.push(['meta', { name: 'robots', content: allowIndex ? 'index,follow' : 'noindex,nofollow' }]);

    if (!is404) {
      heads.push(['link', { rel: 'canonical', href: canonical }]);
    }

    const ogImagePath = fm.ogImage || '/brand/og-default.png';
    const fullOgImage = `${SITE_CONFIG.domain}${ogImagePath}`;
    heads.push(['meta', { property: 'og:type', content: fm.ogType || 'article' }]);
    heads.push(['meta', { property: 'og:title', content: pageTitle }]);
    heads.push(['meta', { property: 'og:description', content: pageDesc }]);
    heads.push(['meta', { property: 'og:url', content: canonical }]);
    heads.push(['meta', { property: 'og:image', content: fullOgImage }]);
    heads.push(['meta', { name: 'twitter:card', content: 'summary_large_image' }]);
    heads.push(['meta', { name: 'twitter:title', content: pageTitle }]);
    heads.push(['meta', { name: 'twitter:description', content: pageDesc }]);
    heads.push(['meta', { name: 'twitter:image', content: fullOgImage }]);

    // 语义化 JSON-LD（绝不虚构 Product/Offer/AggregateRating）
    const schemaGraph: any[] = [
      {
        '@type': 'Organization',
        '@id': `${SITE_CONFIG.domain}/#organization`,
        name: SITE_CONFIG.brandFull,
        url: `${SITE_CONFIG.domain}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_CONFIG.domain}/brand/mark.svg`,
          width: 64,
          height: 64,
        },
        sameAs: [SITE_CONFIG.telegramUrl],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_CONFIG.domain}/#website`,
        url: `${SITE_CONFIG.domain}/`,
        name: SITE_CONFIG.brandFull,
        inLanguage: SITE_CONFIG.language,
        publisher: { '@id': `${SITE_CONFIG.domain}/#organization` },
        potentialAction: {
          '@type': 'SearchAction',
          target: `${SITE_CONFIG.domain}/search/?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
    ];

    if (!is404) {
      const schemaType = fm.schemaType || 'WebPage';
      const mainEntity: any = {
        '@type': schemaType,
        '@id': `${canonical}#primary`,
        url: canonical,
        name: pageTitle,
        headline: fm.h1 || pageTitle,
        description: pageDesc,
        inLanguage: SITE_CONFIG.language,
        isPartOf: { '@id': `${SITE_CONFIG.domain}/#website` },
        datePublished: publishedAt,
        dateModified: updatedAt,
      };
      if (schemaType === 'Article' || schemaType === 'TechArticle') {
        mainEntity.author = { '@id': `${SITE_CONFIG.domain}/#organization` };
        mainEntity.publisher = { '@id': `${SITE_CONFIG.domain}/#organization` };
      }
      schemaGraph.push(mainEntity);

      // BreadcrumbList
      const parts = pageData.relativePath
        .replace(/index\.md$/, '')
        .replace(/\.md$/, '')
        .split('/')
        .filter(Boolean);
      const itemListElement = [
        {
          '@type': 'ListItem',
          position: 1,
          name: '首页',
          item: `${SITE_CONFIG.domain}/`,
        },
      ];
      let acc = '';
      parts.forEach((seg, idx) => {
        acc += '/' + seg;
        const isLast = idx === parts.length - 1;
        itemListElement.push({
          '@type': 'ListItem',
          position: idx + 2,
          name: isLast
            ? (fm.shortTitle || fm.brandName || pageTitle)
            : (BREADCRUMB_LABEL_MAP[seg] || seg),
          item: `${SITE_CONFIG.domain}${acc}/`,
        });
      });
      schemaGraph.push({
        '@type': 'BreadcrumbList',
        itemListElement,
      });

      // 仅当页面明确配置了与正文 <h3> 一一同步的 faqs 数组时生成 FAQPage
      if (Array.isArray(fm.faqs) && fm.faqs.length > 0) {
        schemaGraph.push({
          '@type': 'FAQPage',
          mainEntity: fm.faqs.map((item: { q: string; a: string }) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.a,
            },
          })),
        });
      }
    }

    heads.push([
      'script',
      { type: 'application/ld+json' },
      JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': schemaGraph,
      }),
    ]);

    return heads;
  },
});
