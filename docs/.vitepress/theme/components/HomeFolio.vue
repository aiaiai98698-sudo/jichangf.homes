<script setup lang="ts">
import { brandsData, sourceRegistryData } from '../utils/data';
import { SITE_CONFIG } from '../../../../config/site';
import BrandMonogram from './BrandMonogram.vue';
import AffiliateCta from './AffiliateCta.vue';
import GuangsuyunFixedPlans from './GuangsuyunFixedPlans.vue';
import HistoricalPerformanceReport from './charts/HistoricalPerformanceReport.vue';

const gsy = brandsData.find((b) => b.slug === 'guangsuyun')!;
const featured15 = brandsData.filter((b) => b.isCommercialFeatured);
const otherBrands = brandsData.filter((b) => !b.isCommercialFeatured);
const stats = sourceRegistryData.statistics;

const pillars = [
  { code: 'F-Find', title: '机场精选推荐', desc: '综合机场推荐、排行榜与多维度筛选口径。', href: '/recommend/' },
  { code: 'F-Folio', title: '品牌深度评测', desc: '34 家机场独立档案与 S/A/B 分级深评。', href: '/reviews/' },
  { code: 'F-Fare', title: '套餐价格研究', desc: '区分实付金额、年付折合月价与一次性每 GB。', href: '/pricing/' },
  { code: 'F-Flip', title: '换机场与平替', desc: '品牌替代对照、剩余流量评估与更换前检查。', href: '/switch/' },
  { code: 'F-Facts', title: '证据与对比实验室', desc: '多品牌横向比较、计算器与数据冲突台账。', href: '/compare/' },
  { code: 'F-Guide', title: '客户端与网络指南', desc: '28 份客户端档案、线路协议百科与故障排查。', href: '/guides/' },
  { code: 'F-Free', title: 'AI 与免费资源', desc: '45 份 AI 工具与 48 份合规免费资源分享。', href: '/resources/' },
];
</script>

<template>
  <div class="ff-home">
    <!-- 首屏不对称科技杂志封面 Hero：左 65% 编辑主视觉 + 右 35% 光速云旗舰商业专栏 -->
    <section class="ff-hero-section">
      <div class="ff-container ff-hero-grid">
        <div class="ff-hero-main ff-fold-corner">
          <div class="ff-hero-top">
            <span class="ff-badge ff-badge-purple">Folio Flow · {{ SITE_CONFIG.concept }}</span>
            <span class="ff-badge ff-badge-muted">全站收录 {{ stats.brandsTotal }} 品牌 · {{ stats.uniqueEntitiesTotal }} 去重实体</span>
          </div>

          <h1 class="ff-hero-h1">
            机场推荐与梯子评测：机场排行榜、套餐价格及品牌选择指南
          </h1>

          <p class="ff-hero-slogan">{{ SITE_CONFIG.slogan }}</p>

          <p class="ff-hero-lead">
            机场翻（JichangF）提供机场品牌研究、套餐价格比较、客户端知识、网络技术、订阅更换指南及 AI 与免费资源，基于真实资料帮助用户理清不同网络服务的实际使用条件与消费成本。
          </p>

          <div class="ff-hero-actions">
            <a href="/recommend/" class="ff-btn ff-btn-primary">浏览综合机场推荐 →</a>
            <a href="/switch/checklist/" class="ff-btn ff-btn-outline">使用换机场前检查工具</a>
            <a href="/compare/" class="ff-btn ff-btn-outline">套餐与流量计算器</a>
          </div>

          <!-- 四大消费阶段入口 -->
          <div class="ff-stage-grid" aria-label="四大消费阶段入口">
            <a href="/guides/" class="ff-stage-item">
              <strong>01 · 第一次选机场</strong>
              <span>协议、线路与购买前核对</span>
            </a>
            <a href="/pricing/" class="ff-stage-item">
              <strong>02 · 套餐消费研究</strong>
              <span>月付、年付折算与一次性包</span>
            </a>
            <a href="/switch/" class="ff-stage-item">
              <strong>03 · 品牌替代指南</strong>
              <span>同价位平替与客户端迁移</span>
            </a>
            <a href="/resources/" class="ff-stage-item">
              <strong>04 · AI 与免费资源</strong>
              <span>45 款 AI 工具与 48 项资源</span>
            </a>
          </div>

          <!-- 原创折页几何 SVG 装饰插画（显式宽高） -->
          <div class="ff-hero-illus" aria-hidden="true">
            <svg width="560" height="68" viewBox="0 0 560 68" fill="none" style="width: 100%; height: auto; display: block;">
              <rect x="1" y="8" width="558" height="52" rx="10" fill="#FCFAF6" stroke="#E2DCE6"/>
              <path d="M24 34H152M210 34H342M400 34H532" stroke="#C9BED4" stroke-width="1.5" stroke-dasharray="4 4"/>
              <circle cx="24" cy="34" r="5" fill="#433568"/>
              <text x="36" y="38" fill="#292536" font-size="11.5" font-weight="600">认识线路与协议</text>
              <circle cx="182" cy="34" r="5" fill="#E9A36F"/>
              <text x="194" y="38" fill="#292536" font-size="11.5" font-weight="600">同口径比价核对</text>
              <circle cx="372" cy="34" r="5" fill="#433568"/>
              <text x="384" y="38" fill="#292536" font-size="11.5" font-weight="600">核查兼容与续费</text>
              <circle cx="536" cy="34" r="5" fill="#54C6A0"/>
            </svg>
          </div>
        </div>

        <!-- 右侧 35%：光速云旗舰商业专栏 -->
        <aside class="ff-hero-spotlight" aria-label="光速云旗舰商业精选">
          <div class="ff-spot-head">
            <span class="ff-badge" style="background: #E9A36F; color: #292536;">第一商业主推 · #01</span>
            <span style="font-size: 12px; color: #E8E0F0;">2020 年资料记载</span>
          </div>

          <div class="ff-spot-brand">
            <BrandMonogram name="光速云" :size="52" variant="amber" />
            <div>
              <h2 style="margin: 0; color: #FFFFFF; font-size: 22px;">光速云</h2>
              <div style="font-size: 13px; color: #E9A36F;">IEPL 专线 / 企业级内网 / VLESS</div>
            </div>
          </div>

          <p class="ff-spot-desc">
            资料记载自 2020 年运营，提供从 99 元/年轻量版、25 元/月极速版到 147 元 247GB 一次性流量共七档套餐，支持自研客户端及 Clash、Shadowrocket 第三方订阅资料。
          </p>

          <ul class="ff-spot-metrics tabular-nums">
            <li><span>年付入门</span><strong>99元/年（69GB/月）</strong></li>
            <li><span>月付入门</span><strong>25元/月（168GB/月）</strong></li>
            <li><span>一次性档</span><strong>147元（247GB总量）</strong></li>
            <li><span>新人优惠码</span><strong>AMM（适用条件以结算为准）</strong></li>
          </ul>

          <div class="ff-spot-actions">
            <a href="/brands/guangsuyun/" class="ff-btn ff-btn-outline" style="width: 100%; border-color: rgba(255,255,255,0.28); background: rgba(255,255,255,0.08); color: #FFFFFF;">
              阅读光速云万字旗舰评测 →
            </a>
          </div>

          <AffiliateCta brand-id="guangsuyun" :compact="true" label="前往光速云注册（含推广链接）" />
        </aside>
      </div>
    </section>

    <div class="ff-container">
      <!-- 光速云固定四档套餐 -->
      <GuangsuyunFixedPlans />

      <!-- 七大特色工程 -->
      <section class="ff-home-block" aria-label="机场翻七大核心工程">
        <div class="ff-block-head">
          <div>
            <span class="ff-badge ff-badge-purple">7 大核心栏目矩阵</span>
            <h2>按消费任务直达对应专题与工具</h2>
          </div>
          <a href="/sitemap/" class="ff-block-more">查看全站地图 →</a>
        </div>
        <div class="ff-pillar-grid">
          <a v-for="p in pillars" :key="p.code" :href="p.href" class="ff-folio-card ff-fold-corner ff-pillar-card">
            <span class="ff-pillar-code">{{ p.code }}</span>
            <h3>{{ p.title }}</h3>
            <p>{{ p.desc }}</p>
          </a>
        </div>
      </section>

      <!-- 15 家重点商业推荐（顺位 01-15） -->
      <section class="ff-home-block" aria-label="15家重点商业推荐品牌">
        <div class="ff-block-head">
          <div>
            <span class="ff-badge ff-badge-amber">固定商业推荐顺位 01 – 15</span>
            <h2>重点商业推荐机场目录（商业顺位 ≠ 客观性能排名）</h2>
          </div>
          <a href="/brands/" class="ff-block-more">筛选全部 34 家品牌 →</a>
        </div>
        <div class="ff-featured-grid">
          <article v-for="b in featured15" :key="b.slug" class="ff-folio-card ff-feat-card">
            <div class="ff-feat-top">
              <BrandMonogram :name="b.name" :size="40" :variant="b.isPrimary ? 'purple' : 'amber'" />
              <div style="min-width: 0; flex: 1;">
                <div class="ff-feat-num tabular-nums">#{{ String(b.commercialOrder).padStart(2, '0') }} · {{ b.tierLabel }}</div>
                <h3 style="margin: 2px 0 0; font-size: 16.5px;">
                  <a :href="`/brands/${b.slug}/`">{{ b.name }}</a>
                </h3>
              </div>
            </div>
            <p class="ff-feat-summary">{{ b.entryPlanSummary }}</p>
            <div class="ff-feat-foot">
              <a :href="`/brands/${b.slug}/`">查看深度档案 →</a>
              <span v-if="b.coupon" class="ff-badge ff-badge-purple">码: {{ b.coupon }}</span>
            </div>
          </article>
        </div>
      </section>

      <!-- 套餐消费与换机场双栏焦点 -->
      <section class="ff-home-block ff-dual-band" aria-label="套餐研究与换机场专题">
        <div class="ff-folio-card ff-dual-card">
          <span class="ff-badge ff-badge-purple">F-Fare · 套餐价格拆解</span>
          <h3>按付款周期与预算研究真实支付成本</h3>
          <p>严格区分月付实付、年付一次性付清总额、年付折合月价与不限时总流量，避免把折算价误认为按月扣费。</p>
          <div class="ff-pill-links">
            <a href="/pricing/ranking/">五维价格榜</a>
            <a href="/pricing/budget/">低预算/便宜机场</a>
            <a href="/pricing/monthly/">月付专题</a>
            <a href="/pricing/yearly/">年付专题</a>
            <a href="/pricing/one-time/">不限时套餐</a>
          </div>
        </div>

        <div class="ff-folio-card ff-dual-card" style="border-color: var(--ff-brand-accent);">
          <span class="ff-badge ff-badge-amber">F-Flip · 机场翻专属工程</span>
          <h3>准备换机场？先用本地检查工具核对迁移成本</h3>
          <p>结合原套餐剩余流量、有效期、常用客户端兼容性与目标品牌条款做更换前核查，不自动指定购买对象、不推定退款。</p>
          <div class="ff-pill-links">
            <a href="/switch/checklist/">打开更换前检查工具 →</a>
            <a href="/switch/">品牌替代对照</a>
            <a href="/guides/subscription-and-migration/">客户端订阅迁移</a>
          </div>
        </div>
      </section>

      <!-- 知识库与证据精选 -->
      <section class="ff-home-block" aria-label="客户端、AI、免费资源与网络百科">
        <div class="ff-block-head">
          <div>
            <span class="ff-badge ff-badge-purple">知识底座与生活扩展</span>
            <h2>客户端、网络百科、AI 工具与免费资源库</h2>
          </div>
        </div>
        <div class="ff-kb-grid">
          <a href="/clients/" class="ff-folio-card ff-kb-card">
            <strong>{{ stats.clientsCount }} 份代理客户端档案</strong>
            <span>覆盖 Windows、macOS、Android、iOS、Linux 与 OpenWrt，区分内核与订阅兼容边界。</span>
          </a>
          <a href="/network/" class="ff-folio-card ff-kb-card">
            <strong>网络线路、协议与故障诊断</strong>
            <span>详解 IEPL、IPLC、BGP、VLESS、Trojan、TUN 模式与节点超时排错顺序。</span>
          </a>
          <a href="/ai/" class="ff-folio-card ff-kb-card">
            <strong>{{ stats.aiToolsCount }} 份 AI 工具档案</strong>
            <span>对话、编程（Codex/Antigravity）、搜索与本地推理的使用条件与账期区别。</span>
          </a>
          <a href="/resources/" class="ff-folio-card ff-kb-card">
            <strong>{{ stats.freeResourcesCount }} 份合法免费资源</strong>
            <span>测速工具、SEO 站长工具、静态建站、开源软件与免费设计素材授权梳理。</span>
          </a>
        </div>
      </section>

      <!-- 历史性能证据示范（非本站实测） -->
      <section class="ff-home-block" aria-label="历史性能记录与事实证据">
        <div class="ff-block-head">
          <div>
            <span class="ff-badge ff-badge-muted">F-Facts · 真实证据与局限示例</span>
            <h2>历史性能文字记录展示（严格区分历史文字与独立实测）</h2>
          </div>
          <a href="/evidence/" class="ff-block-more">查看全站冲突与证据中心 →</a>
        </div>
        <HistoricalPerformanceReport brand-id="guangsuyun" />
      </section>

      <!-- 其余 19 家品牌全量直达 + 最新更新记录 -->
      <section class="ff-home-block" aria-label="其余19家收录品牌与历史档案">
        <div class="ff-block-head">
          <div>
            <span class="ff-badge ff-badge-purple">第 16 – 34 家收录品牌直达</span>
            <h2>其余 15 家常规收录与 4 家历史留档品牌</h2>
          </div>
          <a href="/changelog/" class="ff-block-more">网站更新记录 (2026-12-10) →</a>
        </div>
        <div class="ff-other-grid">
          <a v-for="b in otherBrands" :key="b.slug" :href="`/brands/${b.slug}/`" class="ff-folio-card ff-other-item">
            <span class="tabular-nums" style="font-size: 12px; color: var(--ff-text-secondary);">#{{ String(b.commercialOrder).padStart(2, '0') }}</span>
            <strong>{{ b.name }}</strong>
            <span class="ff-badge" :class="b.isHistorical ? 'ff-badge-muted' : 'ff-badge-purple'" style="font-size: 11px;">
              {{ b.isHistorical ? '历史档案' : '常规收录' }}
            </span>
          </a>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.ff-hero-section {
  padding: 28px 0 18px;
  border-bottom: 1px solid var(--ff-border-subtle);
  background: linear-gradient(180deg, #FCFAF6 0%, #F4EFF8 100%);
}
.ff-hero-grid {
  display: grid;
  grid-template-columns: 1.8fr 1fr;
  gap: 22px;
  align-items: stretch;
}
@media (max-width: 1000px) {
  .ff-hero-grid { grid-template-columns: 1fr; }
}
.ff-hero-main {
  background: var(--ff-bg-content);
  border: 1px solid var(--ff-border-subtle);
  border-radius: var(--ff-radius-lg);
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
@media (max-width: 600px) {
  .ff-hero-main { padding: 20px 16px; }
}
.ff-hero-top {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.ff-hero-h1 {
  margin: 0;
  font-size: clamp(1.55rem, 2.7vw, 2.2rem);
  line-height: 1.25;
  color: var(--ff-brand-primary);
  font-weight: 800;
}
.ff-hero-slogan {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  color: var(--ff-brand-accent-dark);
}
.ff-hero-lead {
  margin: 0;
  font-size: 15px;
  color: var(--ff-text-secondary);
  line-height: 1.7;
}
.ff-hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.ff-stage-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  margin-top: 6px;
}
@media (max-width: 720px) {
  .ff-stage-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 400px) {
  .ff-stage-grid { grid-template-columns: 1fr; }
}
.ff-stage-item {
  padding: 10px 12px;
  background: var(--ff-bg-page);
  border: 1px solid var(--ff-border-subtle);
  border-radius: var(--ff-radius-sm);
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.ff-stage-item:hover {
  border-color: var(--ff-brand-primary);
  background: var(--ff-bg-tint);
}
.ff-stage-item strong { font-size: 13px; color: var(--ff-brand-primary); }
.ff-stage-item span { font-size: 11.5px; color: var(--ff-text-secondary); }

.ff-hero-spotlight {
  background: var(--ff-brand-primary);
  color: #F4F0F8;
  border-radius: var(--ff-radius-lg);
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.ff-spot-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}
.ff-spot-brand {
  display: flex;
  align-items: center;
  gap: 12px;
}
.ff-spot-desc {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.65;
  color: #E8E0F0;
}
.ff-spot-metrics {
  list-style: none;
  margin: 0;
  padding: 12px;
  background: rgba(16, 24, 39, 0.35);
  border-radius: var(--ff-radius-md);
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 13px;
}
.ff-spot-metrics li {
  display: flex;
  justify-content: space-between;
  gap: 8px;
}
.ff-spot-metrics span { color: #D7CCE2; }
.ff-spot-metrics strong { color: #E9A36F; }

.ff-home-block {
  margin: 34px 0;
}
.ff-block-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 10px;
  margin-bottom: 16px;
}
.ff-block-head h2 {
  margin: 6px 0 0;
  font-size: clamp(1.2rem, 2vw, 1.5rem);
  color: var(--ff-text-primary);
}
.ff-block-more {
  font-size: 14px;
  font-weight: 700;
}

.ff-pillar-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}
@media (max-width: 960px) {
  .ff-pillar-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 520px) {
  .ff-pillar-grid { grid-template-columns: 1fr; }
}
.ff-pillar-card {
  padding: 16px;
}
.ff-pillar-code {
  font-size: 12px;
  font-weight: 800;
  color: var(--ff-brand-accent-dark);
  letter-spacing: 0.06em;
}
.ff-pillar-card h3 {
  margin: 4px 0 6px;
  font-size: 16px;
  color: var(--ff-brand-primary);
}
.ff-pillar-card p {
  margin: 0;
  font-size: 13px;
  color: var(--ff-text-secondary);
  line-height: 1.55;
}

.ff-featured-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}
@media (max-width: 960px) {
  .ff-featured-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 580px) {
  .ff-featured-grid { grid-template-columns: 1fr; }
}
.ff-feat-card {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.ff-feat-top {
  display: flex;
  align-items: center;
  gap: 10px;
}
.ff-feat-num {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--ff-text-secondary);
}
.ff-feat-summary {
  margin: 0;
  font-size: 13px;
  color: var(--ff-text-secondary);
  line-height: 1.55;
  flex: 1;
}
.ff-feat-foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  font-weight: 700;
  padding-top: 8px;
  border-top: 1px solid var(--ff-border-subtle);
}

.ff-dual-band {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
@media (max-width: 760px) {
  .ff-dual-band { grid-template-columns: 1fr; }
}
.ff-dual-card {
  padding: 22px;
}
.ff-dual-card h3 {
  margin: 10px 0 8px;
  font-size: 18px;
  color: var(--ff-brand-primary);
}
.ff-dual-card p {
  margin: 0 0 14px;
  font-size: 14px;
  color: var(--ff-text-secondary);
}
.ff-pill-links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.ff-pill-links a {
  padding: 5px 11px;
  border-radius: 999px;
  background: var(--ff-bg-tint);
  font-size: 13px;
  font-weight: 600;
}

.ff-kb-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}
@media (max-width: 900px) {
  .ff-kb-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 520px) {
  .ff-kb-grid { grid-template-columns: 1fr; }
}
.ff-kb-card {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.ff-kb-card strong { font-size: 15px; color: var(--ff-brand-primary); }
.ff-kb-card span { font-size: 13px; color: var(--ff-text-secondary); line-height: 1.55; }

.ff-other-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;
}
@media (max-width: 1000px) {
  .ff-other-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 560px) {
  .ff-other-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
.ff-other-item {
  padding: 12px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
}
.ff-other-item strong { font-size: 14.5px; color: var(--ff-text-primary); }
</style>
