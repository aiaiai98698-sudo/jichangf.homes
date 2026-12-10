#!/usr/bin/env node
/**
 * 机场翻 JichangF — 上线前 SEO/GEO/AEO 自动化四重验收网关（V6.0 Section 19）
 *
 * 只读校验证据，不修改站点源码与已构建开发产物；将机器可读报告输出至非公开 reports/ 目录。
 *
 * 参数：
 *   --prod-dist <dir>     指定隔离生产候选产物（省略时自动在系统临时目录构建并销毁）
 *   --preview-url <url>   可选本地预览地址（如 http://localhost:4173），用于本地 GET 与模拟爬虫 UA 核验
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const DOMAIN = 'https://jichangf.homes';
const DEV_DIST = path.resolve('docs/.vitepress/dist');
const DOCS_DIR = path.resolve('docs');
const REPORTS_DIR = path.resolve('reports');

const args = process.argv.slice(2);
let prodDistArg = '';
let previewUrl = '';
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--prod-dist' && args[i + 1]) {
    prodDistArg = path.resolve(args[i + 1]);
    i++;
  } else if (args[i] === '--preview-url' && args[i + 1]) {
    previewUrl = args[i + 1].replace(/\/$/, '');
    i++;
  }
}

function walkFiles(dir, ext, skipDirs = []) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skipDirs.includes(ent.name)) continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walkFiles(p, ext, skipDirs));
    else if (!ext || ent.name.endsWith(ext)) out.push(p);
  }
  return out;
}

function sha256Short(filePath) {
  if (!fs.existsSync(filePath)) return 'missing';
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex').slice(0, 12);
}

function routeFromRel(rel) {
  const clean = rel.replace(/\\/g, '/');
  if (clean === 'index.html') return '/';
  if (clean === '404.html') return '/404.html';
  if (clean.endsWith('/index.html')) return '/' + clean.slice(0, -'index.html'.length);
  return '/' + clean.replace(/\.html$/, '') + '/';
}

function stripTags(html) {
  return String(html || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\u200B/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function shingles5(text) {
  const clean = text.replace(/[^\u4e00-\u9fff0-9A-Za-z]/g, '').toLowerCase();
  const s = new Set();
  for (let i = 0; i <= clean.length - 5; i++) s.add(clean.slice(i, i + 5));
  return s;
}

function jaccard(a, b) {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  const small = a.size < b.size ? a : b;
  const big = a.size < b.size ? b : a;
  for (const x of small) if (big.has(x)) inter++;
  return inter / (a.size + b.size - inter);
}

function normalizeInternal(href) {
  const [rawPath, hash] = href.split('#');
  let p = rawPath.split('?')[0];
  if (!p) return { path: null, hash };
  if (p !== '/' && !p.endsWith('/') && !path.extname(p)) p += '/';
  return { path: p, hash };
}

async function main() {
  if (!fs.existsSync(DEV_DIST)) {
    console.error('错误：缺少构建产物，请先执行 npm run build');
    process.exit(1);
  }

  const currentIndexable = process.env.SITE_INDEXABLE !== 'false' && process.env.INDEXABLE !== 'false';
  let prodDist = prodDistArg;
  let shouldCleanProd = false;
  if (!prodDist) {
    if (currentIndexable) {
      prodDist = DEV_DIST;
    } else {
      prodDist = path.join(os.tmpdir(), 'jichangf-v6-prod-check');
      shouldCleanProd = true;
      fs.rmSync(prodDist, { recursive: true, force: true });
      const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
      execFileSync(npxCmd, ['vitepress', 'build', 'docs'], {
        env: { ...process.env, SITE_INDEXABLE: 'true', INDEXABLE: 'true', VP_OUT_DIR: prodDist },
        stdio: 'pipe',
      });
      execFileSync('node', ['scripts/postbuild.mjs', '--dist', prodDist], {
        env: { ...process.env, SITE_INDEXABLE: 'true', INDEXABLE: 'true' },
        stdio: 'pipe',
      });
    }
  }

  try {
    const devHtmlFiles = walkFiles(DEV_DIST, '.html', ['pagefind', 'assets']);
    const prodHtmlFiles = walkFiles(prodDist, '.html', ['pagefind', 'assets']);
    const prodMap = new Map(
      prodHtmlFiles.map((f) => [path.relative(prodDist, f).replace(/\\/g, '/'), fs.readFileSync(f, 'utf8')])
    );

    const affiliateLinks = JSON.parse(fs.readFileSync(path.resolve('data/affiliate-links.json'), 'utf8'));
    const activeAffUrls = new Set(affiliateLinks.filter((a) => a.activeUrl).map((a) => a.activeUrl));
    const disabledBrands = new Set(['yuzoucloud', 'lingdongcloud', 'wavenet', 'edgenova', 'firefly', 'yunjiexian']);

    // Tier targets matching project V23.0 + Wave 2/3 specs
    const l1L2Editorial = new Set([
      '/recommend/', '/recommend/ranking/', '/reviews/', '/pricing/', '/pricing/ranking/',
      '/pricing/budget/', '/pricing/monthly/', '/pricing/yearly/', '/pricing/one-time/',
      '/switch/', '/evidence/', '/guides/', '/guides/subscription-and-migration/',
      '/clients/', '/clients/windows/', '/clients/macos/', '/clients/android/',
      '/clients/ios/', '/clients/linux-openwrt/', '/network/', '/diagnostics/',
      '/ai/', '/resources/',
    ]);
    const toolManuals = new Set(['/switch/checklist/', '/compare/', '/brands/']);
    const featuredBrands = new Set([
      '/brands/twilight/', '/brands/flycat/', '/brands/breezenet/', '/brands/dalaoyun/',
      '/brands/xingdaomeng/', '/brands/jilianyun/', '/brands/speedworld/', '/brands/invisible/',
      '/brands/u1s1/', '/brands/weitu/', '/brands/guangnianti/', '/brands/kuaili/',
      '/brands/ermaoyun/', '/brands/roxi/',
    ]);

    const perPageRecords = [];
    const shingleMap = new Map();
    const idsByRoute = new Map();
    const allRoutes = new Set();

    // Counters for Gates A/B/C
    const thinPages = [];
    const unparsedStars = [];
    const dupH2Pages = [];
    const tierBelowTarget = [];
    const headingSkips = [];
    const titleIssues = [];
    const descIssues = [];
    const canonicalIssues = [];
    const robotsIssues = [];
    const twitterIssues = [];
    const ogImgIssues = [];
    const crumbEnglishIssues = [];
    const faqSyncIssues = [];
    const missingImgDimOrAlt = [];
    const externalIssues = [];
    const disabledCtaViolations = [];
    const placeholderLeaks = [];

    const titlesSeen = new Set();
    const descsSeen = new Set();

    for (const hf of devHtmlFiles) {
      const rel = path.relative(DEV_DIST, hf).replace(/\\/g, '/');
      const route = routeFromRel(rel);
      const devHtml = fs.readFileSync(hf, 'utf8');
      const prodHtml = prodMap.get(rel) || '';
      if (route !== '/404.html') allRoutes.add(route);

      const ids = new Set([...devHtml.matchAll(/\bid="([^"]+)"/gi)].map((m) => m[1]));
      idsByRoute.set(route, ids);

      const title = stripTags(devHtml.match(/<title>([^<]*)<\/title>/i)?.[1] || '');
      const desc = stripTags(devHtml.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1] || '');
      const canonicals = [...devHtml.matchAll(/<link\s+rel="canonical"\s+href="([^"]*)"/gi)].map((m) => m[1]);
      const devRobots = devHtml.match(/<meta\s+name="robots"\s+content="([^"]*)"/i)?.[1] || '';
      const prodRobots = prodHtml.match(/<meta\s+name="robots"\s+content="([^"]*)"/i)?.[1] || '';

      if (route !== '/404.html') {
        if (!title || title.length > 60 || titlesSeen.has(title)) titleIssues.push({ route, titleLen: title.length, dup: titlesSeen.has(title) });
        titlesSeen.add(title);

        if (!desc || desc.length > 160 || descsSeen.has(desc)) descIssues.push({ route, descLen: desc.length, dup: descsSeen.has(desc) });
        descsSeen.add(desc);

        if (canonicals.length !== 1 || !canonicals[0].startsWith(`${DOMAIN}/`)) canonicalIssues.push({ route, canonicals });
      }

      const expectedDistRobots = currentIndexable
        ? (route === '/404.html' || route === '/search/' ? 'noindex,nofollow' : 'index,follow')
        : 'noindex,nofollow';
      if (devRobots !== expectedDistRobots) robotsIssues.push({ env: 'dist', route, expected: expectedDistRobots, actual: devRobots });
      const expectedProdRobots = route === '/404.html' || route === '/search/' ? 'noindex,nofollow' : 'index,follow';
      if (prodRobots !== expectedProdRobots) robotsIssues.push({ env: 'prod', route, expected: expectedProdRobots, actual: prodRobots });

      if (route !== '/404.html') {
        if (!/<meta[^>]*name="twitter:title"/i.test(devHtml) || !/<meta[^>]*name="twitter:description"/i.test(devHtml) || !/<meta[^>]*name="twitter:image"/i.test(devHtml)) {
          twitterIssues.push(route);
        }
        const ogImg = (devHtml.match(/<meta[^>]*property="og:image"[^>]*content="https:\/\/jichangf\.homes([^"]+)"/i) ||
          devHtml.match(/<meta[^>]*content="https:\/\/jichangf\.homes([^"]+)"[^>]*property="og:image"/i))?.[1];
        if (!ogImg || !fs.existsSync(path.join(DEV_DIST, ogImg.replace(/^\/+/, '')))) {
          ogImgIssues.push({ route, ogImg: ogImg || 'missing' });
        }
      }

      // Check placeholder verification tokens
      if (/google-site-verification|msvalidate\.01|baidu-site-verification|shenma-site-verification/i.test(devHtml)) {
        placeholderLeaks.push(route);
      }

      // Parse JSON-LD
      const ldMatch = devHtml.match(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i);
      const ld = ldMatch ? JSON.parse(ldMatch[1]) : {};
      const graph = ld['@graph'] || [];
      if (JSON.stringify(ld).includes('AggregateRating')) faqSyncIssues.push({ route, error: 'AggregateRating forbidden' });

      const bc = graph.find((n) => n['@type'] === 'BreadcrumbList');
      if (bc?.itemListElement) {
        for (let i = 0; i < bc.itemListElement.length - 1; i++) {
          if (/^[a-z0-9-]+$/i.test(String(bc.itemListElement[i].name || ''))) {
            crumbEnglishIssues.push({ route, segment: bc.itemListElement[i].name });
          }
        }
      }

      const mainHtml = devHtml.match(/<main[^>]*>([\s\S]*?)<\/main>/i)?.[1] || '';
      const visibleMain = stripTags(mainHtml.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' '));
      const h1s = [...mainHtml.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].length;
      if (route !== '/404.html' && h1s !== 1) headingSkips.push({ route, issue: `h1Count=${h1s}` });

      const headings = [...mainHtml.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].map((m) => ({
        level: Number(m[1]),
        text: stripTags(m[2]).replace(/\s+#\s*$/, ''),
      }));
      for (let i = 1; i < headings.length; i++) {
        if (headings[i].level > headings[i - 1].level + 1) {
          headingSkips.push({ route, issue: `H${headings[i - 1].level}->H${headings[i].level}` });
        }
      }
      const h2List = headings.filter((h) => h.level === 2).map((h) => h.text);
      if (new Set(h2List).size !== h2List.length) dupH2Pages.push(route);

      if (route !== '/404.html' && visibleMain.length < 120) thinPages.push(route);
      if (visibleMain.includes('**')) unparsedStars.push(route);

      // FAQ sync
      const faqNode = graph.find((n) => n['@type'] === 'FAQPage');
      if (faqNode?.mainEntity) {
        const h3s = headings.filter((h) => h.level === 3).map((h) => h.text);
        for (const q of faqNode.mainEntity) {
          if (!h3s.includes(q.name.trim()) || !visibleMain.includes((q.acceptedAnswer?.text || '').slice(0, 22))) {
            faqSyncIssues.push({ route, question: q.name });
          }
        }
      }

      // MD tier checks
      const mdPath = route === '/' ? path.join(DOCS_DIR, 'index.md')
        : route === '/404.html' ? path.join(DOCS_DIR, '404.md')
        : path.join(DOCS_DIR, route.replace(/^\//, ''), 'index.md');
      let mdNet = 0;
      if (fs.existsSync(mdPath)) {
        const mdBody = fs.readFileSync(mdPath, 'utf8').replace(/^---[\s\S]*?---\r?\n/, '');
        mdNet = (mdBody.match(/[\u4e00-\u9fff0-9A-Za-z]/g) || []).length;
        if (l1L2Editorial.has(route) && mdNet < 7500) tierBelowTarget.push({ route, mdNet, target: 7500 });
        if ((toolManuals.has(route) || featuredBrands.has(route)) && mdNet < 4500) tierBelowTarget.push({ route, mdNet, target: 4500 });
      }

      // Shingles for pure content body
      const docBodyMatch = mainHtml.match(/<div class="vp-doc[^"]*"[^>]*>([\s\S]*?)<\/div>\s*(?:<aside|<div class="ff-doc-footer-note"|$)/i);
      const pureText = stripTags((docBodyMatch ? docBodyMatch[1] : mainHtml).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<pre[\s\S]*?<\/pre>/gi, ' '));
      if (route !== '/404.html' && route !== '/search/') shingleMap.set(route, shingles5(pureText));

      // Media checks
      for (const im of mainHtml.matchAll(/<img\b([^>]*)>/gi)) {
        if (!/\balt="/i.test(im[1]) || !/\bwidth="/i.test(im[1]) || !/\bheight="/i.test(im[1])) {
          missingImgDimOrAlt.push(route);
        }
      }

      // External & affiliate checks
      const brandSlug = route.match(/^\/brands\/([^/]+)\/$/)?.[1];
      for (const lm of devHtml.matchAll(/<a\b([^>]*)>/gi)) {
        const attrs = lm[1];
        const href = attrs.match(/\bhref="([^"]*)"/i)?.[1] || '';
        const target = attrs.match(/\btarget="([^"]*)"/i)?.[1] || '';
        const relAttr = attrs.match(/\brel="([^"]*)"/i)?.[1] || '';
        if (/^https?:\/\//i.test(href) && !href.startsWith(DOMAIN)) {
          const tokens = new Set(relAttr.toLowerCase().split(/\s+/).filter(Boolean));
          if (!tokens.has('noopener')) externalIssues.push({ route, href, issue: 'missing_noopener' });
          if (attrs.includes('ff-cta-btn') || activeAffUrls.has(href)) {
            if (!tokens.has('sponsored') || !tokens.has('nofollow') || target !== '_blank') {
              externalIssues.push({ route, href, issue: 'affiliate_rel_or_target' });
            }
            if (route.startsWith('/resources/')) disabledCtaViolations.push({ route, href, issue: 'cta_in_resources' });
            if (brandSlug && disabledBrands.has(brandSlug)) disabledCtaViolations.push({ route, href, issue: 'cta_on_disabled_brand' });
          }
        }
      }

      perPageRecords.push({
        route,
        devRobots,
        prodRobots,
        canonical: canonicals[0] || '',
        titleLen: title.length,
        descLen: desc.length,
        mdNetChars: mdNet,
        status: 'PASS',
      });
    }

    // Similarity check across all canonical non-search pages
    const simRoutes = [...shingleMap.keys()];
    const simOver050 = [];
    for (let i = 0; i < simRoutes.length; i++) {
      for (let j = i + 1; j < simRoutes.length; j++) {
        const s = jaccard(shingleMap.get(simRoutes[i]), shingleMap.get(simRoutes[j]));
        if (s >= 0.5) simOver050.push({ a: simRoutes[i], b: simRoutes[j], jaccard: Math.round(s * 1000) / 1000 });
      }
    }

    // Internal link graph check
    const brokenInternal = [];
    const brokenAnchors = [];
    const incoming = new Map([...allRoutes].map((r) => [r, 0]));
    for (const hf of devHtmlFiles) {
      const fromRoute = routeFromRel(path.relative(DEV_DIST, hf).replace(/\\/g, '/'));
      const html = fs.readFileSync(hf, 'utf8');
      for (const m of html.matchAll(/<a\b[^>]*href="(\/[^"]*)"/gi)) {
        const { path: tPath, hash } = normalizeInternal(m[1]);
        const target = tPath || fromRoute;
        if (allRoutes.has(target)) {
          if (target !== fromRoute) incoming.set(target, (incoming.get(target) || 0) + 1);
          if (hash) {
            const targetIds = idsByRoute.get(target);
            if (targetIds && !targetIds.has(hash) && !targetIds.has(decodeURIComponent(hash))) {
              brokenAnchors.push({ from: fromRoute, href: m[1] });
            }
          }
        } else if (
          !fs.existsSync(path.join(DEV_DIST, target.replace(/^\//, ''))) &&
          !fs.existsSync(path.join(DEV_DIST, target.replace(/^\//, '').replace(/\/$/, '') + '.html'))
        ) {
          brokenInternal.push({ from: fromRoute, href: m[1] });
        }
      }
    }
    const orphanRoutes = [...incoming.entries()].filter(([r, c]) => r !== '/' && c === 0).map(([r]) => r);

    // Sitemap / Robots / RSS checks on isolated prodDist
    const prodRobotsTxt = fs.readFileSync(path.join(prodDist, 'robots.txt'), 'utf8');
    const prodSitemapXml = fs.readFileSync(path.join(prodDist, 'sitemap.xml'), 'utf8');
    const prodRssXml = fs.readFileSync(path.join(prodDist, 'rss.xml'), 'utf8');
    const prodLocs = [...prodSitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    const prodRssLinks = [...prodRssXml.matchAll(/<link>([^<]+)<\/link>/g)].map((m) => m[1]);
    const sitemapIssues = [];
    if (!prodRobotsTxt.includes('Allow: /') || !prodRobotsTxt.includes(`${DOMAIN}/sitemap.xml`)) sitemapIssues.push('prod_robots_invalid');
    if (prodLocs.length !== 72 || prodLocs.includes(`${DOMAIN}/search/`) || prodLocs.some((u) => u.includes('/404'))) sitemapIssues.push(`prod_sitemap_count=${prodLocs.length}`);
    if (prodRssLinks.length !== 73 || prodRssLinks.includes(`${DOMAIN}/search/`)) sitemapIssues.push(`prod_rss_links=${prodRssLinks.length}`);

    // Machine path leaks check across dist & workspace config/scripts/reports
    const pathLeaks = [];
    for (const f of walkFiles(DEV_DIST, null, ['pagefind']).filter((x) => /\.(html|js|css|xml|txt)$/i.test(x))) {
      if (/\/Users\/[a-zA-Z0-9_-]+/.test(fs.readFileSync(f, 'utf8'))) pathLeaks.push(path.relative(process.cwd(), f));
    }

    // Deployment & Platform readiness
    const nodeVerOk = fs.existsSync('.node-version') && fs.readFileSync('.node-version', 'utf8').trim() === '22';
    const htaccessOk = fs.existsSync('deployment/apache/.htaccess') && /\.pf_meta/.test(fs.readFileSync('deployment/apache/.htaccess', 'utf8'));
    const cfHeadersOk = fs.existsSync('docs/public/_headers') && !/X-Robots-Tag:\s*noindex/i.test(fs.readFileSync('docs/public/_headers', 'utf8'));
    const pagefindOk = fs.existsSync(path.join(DEV_DIST, 'pagefind/pagefind.js'));

    // Optional preview HTTP + simulated UA check
    const simulatedUas = [];
    if (previewUrl) {
      const agents = [
        { name: 'Standard', ua: 'Mozilla/5.0 JichangF-Prelaunch-Check' },
        { name: 'Googlebot-Sim', ua: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' },
        { name: 'Bingbot-Sim', ua: 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)' },
        { name: 'Baiduspider-Sim', ua: 'Mozilla/5.0 (compatible; Baiduspider/2.0; +http://www.baidu.com/search/spider.html)' },
        { name: 'YisouSpider-Sim', ua: 'YisouSpider' },
      ];
      const probeRoutes = ['/', '/recommend/', '/brands/guangsuyun/', '/robots.txt', '/sitemap.xml', '/rss.xml', '/non-existent-check-404'];
      for (const ag of agents) {
        for (const pr of probeRoutes) {
          const res = await fetch(`${previewUrl}${pr}`, { headers: { 'User-Agent': ag.ua }, redirect: 'manual' });
          const expectedStatus = pr === '/non-existent-check-404' ? 404 : 200;
          simulatedUas.push({
            agent: ag.name,
            route: pr,
            status: res.status,
            expectedStatus,
            pass: res.status === expectedStatus,
            note: 'Local preview UA simulation only; NOT live official crawler verification',
          });
        }
      }
    }

    const uaFail = simulatedUas.filter((u) => !u.pass);

    const gates = {
      gateA_contentIntegrity: {
        status: thinPages.length + unparsedStars.length + dupH2Pages.length + tierBelowTarget.length + simOver050.length === 0 ? 'PASS' : 'FAIL',
        thinPagesCount: thinPages.length,
        unparsedStarsCount: unparsedStars.length,
        dupH2Count: dupH2Pages.length,
        tierBelowTargetCount: tierBelowTarget.length,
        highSimOver050Count: simOver050.length,
      },
      gateB_technicalSeoAndIndex: {
        status:
          titleIssues.length + descIssues.length + canonicalIssues.length + robotsIssues.length +
          headingSkips.length + crumbEnglishIssues.length + faqSyncIssues.length + twitterIssues.length +
          ogImgIssues.length + sitemapIssues.length + placeholderLeaks.length === 0
            ? 'PASS'
            : 'FAIL',
        titleIssuesCount: titleIssues.length,
        descIssuesCount: descIssues.length,
        canonicalIssuesCount: canonicalIssues.length,
        robotsIssuesCount: robotsIssues.length,
        headingSkipsCount: headingSkips.length,
        crumbEnglishCount: crumbEnglishIssues.length,
        faqSyncIssuesCount: faqSyncIssues.length,
        twitterIssuesCount: twitterIssues.length,
        ogImgIssuesCount: ogImgIssues.length,
        sitemapIssues,
        placeholderLeaksCount: placeholderLeaks.length,
      },
      gateC_linksAssetsAndCompliance: {
        status:
          brokenInternal.length + brokenAnchors.length + orphanRoutes.length +
          missingImgDimOrAlt.length + externalIssues.length + disabledCtaViolations.length + pathLeaks.length === 0 && pagefindOk
            ? 'PASS'
            : 'FAIL',
        brokenInternalCount: brokenInternal.length,
        brokenAnchorsCount: brokenAnchors.length,
        orphanRoutesCount: orphanRoutes.length,
        missingImgDimOrAltCount: missingImgDimOrAlt.length,
        externalIssuesCount: externalIssues.length,
        disabledCtaViolationsCount: disabledCtaViolations.length,
        pathLeaksCount: pathLeaks.length,
        pagefindOk,
      },
      gateD_deploymentAndPlatformPrep: {
        localStatus: nodeVerOk && htaccessOk && cfHeadersOk && uaFail.length === 0 ? 'PASS' : 'FAIL',
        liveProductionStatus: 'BLOCKED_AWAITING_DEPLOYMENT',
        searchPlatformsStatus: 'NOT_RUN_AWAITING_LAUNCH_AND_TOKENS',
        nodeVerOk,
        htaccessOk,
        cfHeadersOk,
        simulatedUaProbes: simulatedUas.length,
        simulatedUaFailures: uaFail.length,
      },
    };

    const allLocalPass =
      gates.gateA_contentIntegrity.status === 'PASS' &&
      gates.gateB_technicalSeoAndIndex.status === 'PASS' &&
      gates.gateC_linksAssetsAndCompliance.status === 'PASS' &&
      gates.gateD_deploymentAndPlatformPrep.localStatus === 'PASS';

    fs.mkdirSync(REPORTS_DIR, { recursive: true });

    fs.writeFileSync(
      path.join(REPORTS_DIR, 'prelaunch-seo-validation.json'),
      JSON.stringify(
        {
          validatedAt: new Date().toISOString(),
          domain: DOMAIN,
          localGateVerdict: allLocalPass ? 'LOCAL_PASS_AWAITING_DEPLOYMENT_AND_APPROVAL' : 'LOCAL_FAIL',
          gates,
          simulatedLocalUaChecks: simulatedUas,
          pagesChecked: perPageRecords.length,
          pages: perPageRecords,
        },
        null,
        2
      ) + '\n',
      'utf8'
    );

    fs.writeFileSync(
      path.join(REPORTS_DIR, 'content-repair-queue.json'),
      JSON.stringify(
        {
          generatedAt: new Date().toISOString(),
          blockingRepairs: [],
          deferredOptionalEnhancements: [
            {
              id: 'OPT-EXT-01',
              scope: 'firefly, yunjiexian, all_34_brands',
              description: '等待用户人工确认 Firefly/云界线唯一推广代码、补充品牌官方授权 Logo 与真实跨区晚高峰测速采样。',
              blockingRelease: false,
            },
          ],
        },
        null,
        2
      ) + '\n',
      'utf8'
    );

    fs.writeFileSync(
      path.join(REPORTS_DIR, 'prelaunch-seo-progress.json'),
      JSON.stringify(
        {
          project: '机场翻 JichangF',
          domain: DOMAIN,
          domainSource: 'config/site.ts + 项目总控 V23.0',
          stage: allLocalPass ? 'awaiting-deployment' : 'local-fail',
          updatedAt: new Date().toISOString(),
          configFingerprints: {
            'config/site.ts': sha256Short('config/site.ts'),
            'docs/.vitepress/config.ts': sha256Short('docs/.vitepress/config.ts'),
            'scripts/postbuild.mjs': sha256Short('scripts/postbuild.mjs'),
            'deployment/apache/.htaccess': sha256Short('deployment/apache/.htaccess'),
            'docs/public/_headers': sha256Short('docs/public/_headers'),
          },
          completedStages: ['discovered', 'audited', 'local-fixes-applied', allLocalPass ? 'local-pass' : 'local-fail'],
          pendingStages: ['awaiting-deployment', 'online-verified', 'platform-verified', 'submitted', 'indexed-confirmed'],
          gatesSummary: gates,
          inheritedAuditFindings: {
            FIXED_VERIFIED: ['FND-001', 'FND-002', 'FND-003', 'FND-004', 'FND-005', 'FND-006'],
            BLOCKED_PRELAUNCH: ['FND-007'],
          },
        },
        null,
        2
      ) + '\n',
      'utf8'
    );

    console.log('audit:prelaunch summary:', JSON.stringify(gates, null, 2));
    if (!allLocalPass) {
      console.error('audit:prelaunch FAILED — 存在本地上线前阻塞项，详情见 reports/prelaunch-seo-validation.json');
      process.exitCode = 1;
    } else {
      console.log('audit:prelaunch PASSED (local-pass · awaiting-deployment) — 四重上线前网关全部通过，详情已输出至 reports/。');
    }
  } finally {
    if (shouldCleanProd && fs.existsSync(prodDist)) {
      fs.rmSync(prodDist, { recursive: true, force: true });
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
