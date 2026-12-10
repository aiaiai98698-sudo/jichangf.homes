<script setup lang="ts">
import { SITE_CONFIG } from '../../../../config/site';
</script>

<template>
  <footer class="ff-footer">
    <div class="ff-container">
      <div class="ff-footer-grid">
        <div>
          <img
            src="/brand/logo-dark.svg"
            alt="机场翻 JichangF"
            width="180"
            height="38"
          />
          <p style="margin: 12px 0 8px; font-weight: 600; color: #FFFFFF;">
            {{ SITE_CONFIG.slogan }}
          </p>
          <p style="margin: 0 0 12px; font-size: 13.5px; color: #DED5EA; line-height: 1.65;">
            {{ SITE_CONFIG.positioning }} · {{ SITE_CONFIG.concept }}。汇集 34 家机场品牌档案、套餐价格拆解、F-Flip 换机场检查、28 份客户端百科及 AI/免费资源研究。
          </p>
          <p style="margin: 0; font-size: 13px; color: #E9A36F;">
            Telegram 联系：<a :href="SITE_CONFIG.telegramUrl" target="_blank" rel="noopener noreferrer" style="color: #E9A36F; text-decoration: underline;">{{ SITE_CONFIG.telegramHandle }}</a>
          </p>
        </div>

        <div>
          <h3 class="ff-footer-col-title">核心内容导航</h3>
          <ul class="ff-footer-links">
            <li><a href="/recommend/">机场精选推荐</a></li>
            <li><a href="/reviews/">品牌深度评测</a></li>
            <li><a href="/pricing/">套餐价格研究</a></li>
            <li><a href="/switch/">换机场与平替</a></li>
            <li><a href="/guides/">翻阅入门指南</a></li>
            <li><a href="/compare/">对比实验室</a></li>
            <li><a href="/clients/">客户端知识库</a></li>
            <li><a href="/ai/">AI 工具中心</a></li>
            <li><a href="/resources/">免费资源分享</a></li>
            <li><a href="/brands/">34 品牌数据库</a></li>
          </ul>
        </div>

        <div>
          <h3 class="ff-footer-col-title">研究方法与可信度中心</h3>
          <ul class="ff-footer-links">
            <li><a href="/editorial-policy/">编辑原则与口径</a></li>
            <li><a href="/methodology/">评测与研究方法</a></li>
            <li><a href="/evidence/">事实证据与风险</a></li>
            <li><a href="/disclosure/">商业推广与排序说明</a></li>
            <li><a href="/network/">网络技术百科</a></li>
            <li><a href="/diagnostics/">网络故障诊断</a></li>
            <li><a href="/corrections/">内容纠错机制</a></li>
            <li><a href="/changelog/">网站更新记录</a></li>
            <li><a href="/contact/">联系方式</a></li>
            <li><a href="/search/">全站中文搜索</a></li>
          </ul>
        </div>
      </div>

      <div class="ff-footer-bottom">
        <div class="ff-footer-legal">
          <a href="/about/">关于我们</a>
          <a href="/privacy/">隐私政策</a>
          <a href="/terms/">服务条款</a>
          <a href="/disclaimer/">免责声明</a>
          <a href="/corrections/">内容纠错</a>
          <a href="/changelog/">更新记录</a>
          <a href="/sitemap/">Sitemap</a>
        </div>
        <div>
          Copyright © {{ SITE_CONFIG.copyrightYear }} {{ SITE_CONFIG.brandFull }} · 索引模式：{{ SITE_CONFIG.indexable ? '允许索引' : '开发锁定（未收录）' }}
        </div>
      </div>
    </div>
  </footer>
</template>
