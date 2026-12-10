#!/usr/bin/env node
/**
 * 全方位浏览器端到端验收（Playwright + 空闲随机端口）：
 * 1. Pagefind 13 个必测中文/英文搜索词验证
 * 2. 交互工具边界与状态流验证（F-Flip、CompareLab、BrandDirectory、CatalogExplorer）
 * 3. 10 组视口宽度（320–1920px）零溢出、菜单交互、零控制台报错及实验室 LCP/CLS 观测
 * 4. 若缺失 og-default.png，由真实 Chromium 渲染 1200x630 PNG 分享图
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const distDir = path.resolve('docs/.vitepress/dist');

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.wasm': 'application/wasm',
  '.pf_meta': 'application/octet-stream',
  '.pf_fragment': 'application/octet-stream',
  '.pf_index': 'application/octet-stream',
  '.pagefind': 'application/octet-stream',
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqUrl = decodeURIComponent((req.url || '/').split('?')[0]);
      const clean = reqUrl.replace(/^\/+/, '');
      const candidates = [
        path.join(distDir, clean),
        path.join(distDir, clean, 'index.html'),
        path.join(distDir, clean + '.html'),
      ];
      let filePath = candidates.find((p) => fs.existsSync(p) && fs.statSync(p).isFile());
      if (!filePath) {
        res.statusCode = 404;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(fs.readFileSync(path.join(distDir, '404.html')));
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream');
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function main() {
  // 0. 校验主公共 bundle（theme.*.js）拆包体积 < 300 KB
  const chunksDir = path.join(distDir, 'assets/chunks');
  const themeChunks = fs.existsSync(chunksDir)
    ? fs.readdirSync(chunksDir).filter((f) => /^theme\..+\.js$/.test(f))
    : [];
  assert.ok(themeChunks.length >= 1, '未找到构建产物中的 theme.*.js chunk');
  for (const tc of themeChunks) {
    const sizeBytes = fs.statSync(path.join(chunksDir, tc)).size;
    assert.ok(sizeBytes < 300 * 1024, `theme chunk ${tc} 体积 ${(sizeBytes / 1024).toFixed(1)} KB 超过 300 KB 上限`);
  }

  const { server, baseUrl } = await startStaticServer();
  let browser;
  try {
    try {
      browser = await chromium.launch({ channel: 'chrome', headless: true });
    } catch {
      browser = await chromium.launch({ headless: true });
    }

    const consoleErrors = [];
    const failedResponses = [];

    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    // 1. 测试真实 404 返回码（在挂载控制台报错监听前执行故意探测）
    const res404 = await page.goto(`${baseUrl}/non-existent-probe-404`, { waitUntil: 'networkidle' });
    assert.equal(res404?.status(), 404, '未知路径必须返回 HTTP 404');

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(`${page.url()}: ${msg.text()}`);
    });
    page.on('response', (res) => {
      if (res.status() >= 400) {
        failedResponses.push(`${res.status()} ${res.url()}`);
      }
    });

    // 2. 导出 og-default.png (1200x630) 如尚未生成
    const ogPngPublic = path.resolve('docs/public/brand/og-default.png');
    const ogPngDist = path.join(distDir, 'brand/og-default.png');
    if (!fs.existsSync(ogPngPublic)) {
      const svgPage = await context.newPage();
      await svgPage.setViewportSize({ width: 1200, height: 630 });
      await svgPage.goto(`${baseUrl}/brand/og-default.svg`, { waitUntil: 'networkidle' });
      const buf = await svgPage.screenshot({ type: 'png' });
      fs.writeFileSync(ogPngPublic, buf);
      fs.writeFileSync(ogPngDist, buf);
      await svgPage.close();
    }

    // 3. 验证 Pagefind 13 个必测词
    await page.goto(`${baseUrl}/search/`, { waitUntil: 'networkidle' });
    const searchTerms = ['光速云', 'Roxi', '99元年付', '147元不限时', '机场替代', '换机场', 'Clash', 'Shadowrocket', 'ChatGPT', 'Antigravity', '免费SEO工具', 'IEPL', '节点超时'];
    for (const term of searchTerms) {
      await page.fill('#ff-global-q', term);
      await page.click('button[type="submit"]');
      await page.locator('.ff-pf-item, .ff-struct-item').first().waitFor({ state: 'visible', timeout: 6000 });
      const hitsCount = await page.locator('.ff-pf-item, .ff-struct-item').count();
      assert.ok(hitsCount >= 1, `Pagefind 搜索词「${term}」未返回任何有效结果`);
    }

    // 4. 验证互动工具功能与边界
    // 4a. F-Flip 换机场检查工具
    await page.goto(`${baseUrl}/switch/checklist/`, { waitUntil: 'networkidle' });
    await page.fill('#sw-rem-gb', '60');
    await page.fill('#sw-usage', '30');
    await page.waitForTimeout(150);
    const estText = await page.locator('.ff-result-summary').innerText();
    assert.ok(estText.includes('60 天'), `F-Flip 估算应含 60 天，实际: ${estText}`);
    await page.fill('#sw-usage', '0');
    await page.waitForTimeout(100);
    const invalidText = await page.locator('.ff-result-summary').innerText();
    assert.ok(invalidText.includes('暂不估算'), 'F-Flip 对 0 月用量必须拒绝输出估算');

    // 4b. 对比实验室计算器
    await page.goto(`${baseUrl}/compare/`, { waitUntil: 'networkidle' });
    await page.selectOption('#calc-mode', 'yearly_monthly_reset');
    await page.fill('#calc-price', '99');
    await page.fill('#calc-quota', '69');
    await page.waitForTimeout(100);
    const calcText = await page.locator('.ff-calc-out').innerText();
    assert.ok(calcText.includes('8.25 元/月') && calcText.includes('828 GB'), '年付折算计算器口径错误');
    await page.fill('#calc-price', '0');
    await page.waitForTimeout(100);
    assert.ok(await page.locator('.ff-calc-err').isVisible(), '缺少正数付款金额必须显示拒绝计算提示');

    // 4c. 品牌库筛选与重置
    await page.goto(`${baseUrl}/brands/`, { waitUntil: 'networkidle' });
    await page.fill('#ff-brand-search', '光速云');
    await page.waitForTimeout(100);
    assert.equal(await page.locator('.ff-bcard').count(), 1, '品牌库筛选「光速云」应匹配 1 张卡片');

    // 4d. 客户端、AI 与免费资源知识库检索验证
    await page.goto(`${baseUrl}/clients/`, { waitUntil: 'networkidle' });
    assert.equal(await page.locator('.ff-cat-card').count(), 28, '客户端知识库应渲染全部 28 份档案');
    await page.fill('#cat-search-clients', 'Clash Verge Rev');
    await page.waitForTimeout(80);
    assert.ok((await page.locator('.ff-cat-card').count()) >= 1, '客户端检索 Clash Verge Rev 应命中');

    await page.goto(`${baseUrl}/ai/`, { waitUntil: 'networkidle' });
    assert.equal(await page.locator('.ff-cat-card').count(), 45, 'AI 工具中心应渲染全部 45 份档案');

    await page.goto(`${baseUrl}/resources/`, { waitUntil: 'networkidle' });
    assert.equal(await page.locator('.ff-cat-card').count(), 48, '免费资源中心应渲染全部 48 份档案');

    // 4e. 验证代码块一键复制按钮（/diagnostics/）与全局 / 快捷搜索弹窗（/）
    await page.goto(`${baseUrl}/diagnostics/`, { waitUntil: 'networkidle' });
    await page.locator('.vp-doc pre .ff-copy-btn').first().waitFor({ state: 'visible', timeout: 3000 });
    await page.locator('.vp-doc pre .ff-copy-btn').first().click();
    await page.waitForTimeout(80);
    const copiedText = await page.locator('.vp-doc pre .ff-copy-btn').first().innerText();
    assert.equal(copiedText.trim(), '已复制 ✓', `代码块复制按钮状态未更新，实际: ${copiedText}`);

    await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
    await page.keyboard.press('/');
    await page.locator('.ff-qsearch-modal').waitFor({ state: 'visible', timeout: 2000 });
    await page.fill('.ff-qsearch-input', '光速云');
    await page.waitForTimeout(80);
    const qHitText = await page.locator('.ff-qsearch-item').first().innerText();
    assert.ok(qHitText.includes('光速云'), `快捷搜索弹窗未匹配光速云，实际: ${qHitText}`);
    await page.keyboard.press('Escape');
    await page.locator('.ff-qsearch-modal').waitFor({ state: 'hidden', timeout: 2000 });

    // 5. 10 组代表视口宽度响应式检查 + 下拉菜单 / 移动端菜单 / 长文目录交互 + 实验室 LCP/CLS
    const viewports = [320, 375, 390, 430, 768, 820, 1024, 1280, 1440, 1920];
    const checkPages = ['/', '/recommend/', '/pricing/yearly/', '/brands/guangsuyun/', '/switch/checklist/', '/compare/', '/diagnostics/'];
    const perfMetrics = {};

    for (const width of viewports) {
      await page.setViewportSize({ width, height: 860 });
      for (const routePath of checkPages) {
        await page.goto(`${baseUrl}${routePath}`, { waitUntil: 'networkidle' });
        const overflow = await page.evaluate(() => {
          return document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
        });
        assert.equal(overflow, false, `视口 ${width}px 在 ${routePath} 发生横向溢出`);

        if (width === 1280 && routePath === '/recommend/') {
          // 测试桌面端右侧悬浮目录可见及滚动吸顶（position: sticky）
          await page.waitForTimeout(150);
          assert.equal(await page.locator('.ff-toc-desktop .ff-toc-card').isVisible(), true, '桌面端右侧悬浮目录未显示');
          assert.ok((await page.locator('.ff-toc-desktop .ff-toc-list a').count()) >= 3, '桌面端悬浮目录条目数量异常');
          await page.evaluate(() => window.scrollTo(0, 1600));
          await page.waitForTimeout(180);
          const tocBox = await page.locator('.ff-toc-desktop .ff-toc-card').boundingBox();
          assert.ok(tocBox && tocBox.y >= 60 && tocBox.y <= 130, `桌面端悬浮目录滚动后未吸顶保持在视口内 (y=${tocBox?.y})`);
          await page.evaluate(() => window.scrollTo(0, 0));
        }

        if (width === 375 && routePath === '/recommend/') {
          // 测试移动端顶部折叠目录点击展开与收起
          await page.waitForTimeout(150);
          assert.equal(await page.locator('.ff-toc-mobile-btn').isVisible(), true, '移动端顶部折叠目录按钮未显示');
          await page.click('.ff-toc-mobile-btn');
          await page.waitForTimeout(100);
          assert.equal(await page.locator('#ff-mobile-toc-list').isVisible(), true, '移动端折叠目录点击后未展开');
          await page.click('.ff-toc-mobile-btn');
        }

        if (width === 1280 && routePath === '/') {
          // 测试桌面下拉菜单悬停不消失
          const trigger = page.locator('.ff-nav-group').first();
          await trigger.hover();
          await page.waitForTimeout(120);
          const menuBox = await trigger.locator('.ff-dropdown-panel').boundingBox();
          assert.ok(menuBox && menuBox.height > 40, '桌面下拉菜单未展开');
          await page.mouse.move(menuBox.x + menuBox.width / 2, menuBox.y + menuBox.height / 2);
          await page.waitForTimeout(120);
          const stillVisible = await trigger.locator('.ff-dropdown-panel').isVisible();
          assert.equal(stillVisible, true, '鼠标移入桌面下拉菜单后菜单立即消失');

          // 记录实验室 LCP / CLS 观测指标
          perfMetrics.desktop1280Home = await page.evaluate(async () => {
            const cls = performance.getEntriesByType('layout-shift').reduce((s, e) => s + (e.hadRecentInput ? 0 : e.value), 0);
            const nav = performance.getEntriesByType('navigation')[0];
            return {
              domContentLoadedMs: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
              loadMs: nav ? Math.round(nav.loadEventEnd) : null,
              cls: Math.round(cls * 10000) / 10000,
            };
          });
        }

        if (width === 375 && routePath === '/') {
          // 测试移动端折叠菜单展开与收起
          await page.click('.ff-mobile-toggle');
          await page.waitForTimeout(100);
          assert.equal(await page.locator('#ff-mobile-drawer').isVisible(), true, '移动端抽屉菜单未打开');
          await page.locator('.ff-mobile-acc-btn').first().click();
          await page.waitForTimeout(80);
          assert.ok((await page.locator('.ff-mobile-sublink').count()) >= 1, '移动端二级菜单未展开');
          await page.click('.ff-mobile-toggle');
        }
      }
    }

    assert.equal(consoleErrors.length, 0, `发现控制台报错: ${consoleErrors.join(' | ')}`);
    assert.equal(failedResponses.length, 0, `发现 4xx/5xx 资源请求: ${failedResponses.join(' | ')}`);

    const themeBundleKb = themeChunks.map((tc) => `${tc}:${(fs.statSync(path.join(chunksDir, tc)).size / 1024).toFixed(1)}KB`).join(', ');
    console.log(`audit:browser PASSED — theme拆包(${themeBundleKb})、代码块复制、快捷搜索弹窗、13 词 Pagefind、互动工具边界、10 视口(320–1920px)、悬停/折叠菜单及零报错全部通过。`);
    console.log('实验室本地预览观测数据（非真实用户现场数据）:', JSON.stringify(perfMetrics));
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
