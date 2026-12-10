#!/usr/bin/env node
/**
 * 批量渲染 8 张核心专题定制 1200x630 Open Graph PNG 分享图，存放于 docs/public/brand/
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const cards = [
  {
    file: 'og-guangsuyun.png',
    kicker: 'FLAGSHIP REVIEW · 第一商业主推',
    title: '光速云深度评测与七档套餐解析',
    subtitle: '25元月付 168GB · 99元年付 69GB/月 · 147元 247GB 一次性 · 优惠码 AMM',
    tag: 'IEPL / IPLC · VLESS · 自研与第三方订阅',
  },
  {
    file: 'og-recommend.png',
    kicker: 'F-FIND · 机场精选推荐',
    title: '机场推荐与梯子选购决策指南',
    subtitle: '五大消费场景决策树 · 三维选型矩阵 · 首次购买前 6 步实操验收 SOP',
    tag: '34 品牌数据库 · 商业顺位与客观指标严格分离',
  },
  {
    file: 'og-pricing.png',
    kicker: 'F-FARE · 套餐消费研究',
    title: '五维套餐价格与名义每 GB 成本研究',
    subtitle: '月付实付 · 年付一次性总额 · 折合月价数学真相 · 不限时流量平衡算例',
    tag: '231 条原始价格行审计 · 剔除 4 家历史档案',
  },
  {
    file: 'og-reviews.png',
    kicker: 'F-FOLIO · 品牌深评中心',
    title: '34 家机场品牌深度评测与研究主轴',
    subtitle: 'S/A/B 三级评测架构 · 15 家重点品牌核心差异 · 识别虚假榜单 7 法',
    tag: '事实归事实 · 宣传归宣传 · 历史归历史',
  },
  {
    file: 'og-switch.png',
    kicker: 'F-FLIP · 机场翻专属工程',
    title: '换机场、平替比较与订阅迁移指南',
    subtitle: '剩余流量与账期估算 · 光速云 vs 暮光 / 极连云 vs 光年梯 · 零中断切换',
    tag: '本地浏览器检查工具 · 绝不收集私人订阅链接',
  },
  {
    file: 'og-guides.png',
    kicker: 'F-GUIDE · 翻阅实用手册',
    title: '全平台客户端、线路百科与故障诊断',
    subtitle: '28 份官方客户端档案 · IEPL/VLESS/TUN 原理解析 · 可复制跨平台排错命令',
    tag: 'Windows · macOS · Android · iOS · Linux & OpenWrt',
  },
  {
    file: 'og-resources.png',
    kicker: 'F-FREE · 扩展知识平台',
    title: '45 款 AI 工具与 48 份合法免费资源',
    subtitle: 'ChatGPT/Claude/Codex/Antigravity · 零成本建站与 SEO 栈 · 商用授权核查',
    tag: '拒绝盗版与破解 · 免费资源区不强插推广按钮',
  },
  {
    file: 'og-compare.png',
    kicker: 'F-FACTS · 对比实验室',
    title: '多品牌并排对比与消费成本计算器',
    subtitle: '三方横向参数对照 · 年付折算与每 GB 成本 · 客户端兼容速查',
    tag: '缺字段拒绝伪算 · 一切计算公开公式可复核',
  },
];

function buildHtml(c) {
  return `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { width: 1200px; height: 630px; background: #FCFAF6; font-family: 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif; display: flex; align-items: center; justify-content: center; padding: 36px; }
  .card { width: 100%; height: 100%; background: #FFFFFF; border: 2px solid #E2DCE6; border-radius: 22px; padding: 52px 58px; position: relative; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between; }
  .fold { position: absolute; top: 0; right: 0; width: 140px; height: 140px; background: linear-gradient(225deg, #FCFAF6 48%, rgba(233,163,111,0.45) 50%, rgba(67,53,104,0.14) 100%); border-bottom-left-radius: 20px; }
  .top { display: flex; align-items: center; gap: 18px; }
  .logo { width: 64px; height: 64px; border-radius: 14px; background: #433568; color: #FCFAF6; display: flex; align-items: center; justify-content: center; font-size: 32px; font-weight: 800; position: relative; }
  .logo::after { content: ''; position: absolute; top: 0; right: 0; width: 18px; height: 18px; background: #E9A36F; border-top-right-radius: 14px; border-bottom-left-radius: 6px; }
  .brand-name { font-size: 28px; font-weight: 800; color: #292536; }
  .kicker { font-size: 16px; font-weight: 700; color: #B66327; letter-spacing: 0.08em; margin-top: 2px; }
  h1 { font-size: 48px; line-height: 1.24; color: #433568; font-weight: 800; margin: 18px 0 14px; max-width: 960px; }
  .sub { font-size: 25px; line-height: 1.5; color: #292536; max-width: 980px; }
  .foot { display: flex; align-items: center; justify-content: space-between; padding-top: 22px; border-top: 1px solid #E2DCE6; }
  .pill { background: #F0EBF5; color: #433568; border: 1.5px solid #C9BED4; padding: 10px 20px; border-radius: 999px; font-size: 20px; font-weight: 700; }
  .domain { font-size: 20px; color: #786D8A; font-weight: 600; }
</style></head><body>
  <div class="card">
    <div class="fold"></div>
    <div>
      <div class="top">
        <div class="logo">F</div>
        <div>
          <div class="brand-name">机场翻 JichangF</div>
          <div class="kicker">${c.kicker}</div>
        </div>
      </div>
      <h1>${c.title}</h1>
      <p class="sub">${c.subtitle}</p>
    </div>
    <div class="foot">
      <div class="pill">${c.tag}</div>
      <div class="domain">https://jichangf.homes</div>
    </div>
  </div>
</body></html>`;
}

async function main() {
  const outDir = path.resolve('docs/public/brand');
  fs.mkdirSync(outDir, { recursive: true });
  let browser;
  try {
    try {
      browser = await chromium.launch({ channel: 'chrome', headless: true });
    } catch {
      browser = await chromium.launch({ headless: true });
    }
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    for (const c of cards) {
      await page.setContent(buildHtml(c), { waitUntil: 'load' });
      await page.screenshot({ path: path.join(outDir, c.file), type: 'png' });
    }
    console.log(`已生成 ${cards.length} 张定制 OG PNG 卡片。`);
  } finally {
    if (browser) await browser.close();
  }
}

main();
