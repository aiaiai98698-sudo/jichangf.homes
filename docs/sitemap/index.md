---
title: 全站 HTML 网站地图
seoTitle: 网站地图（HTML Sitemap）｜机场翻 JichangF
h1: 机场翻全站 HTML 网站地图
description: 汇总机场翻 JichangF 全部核心专题栏目、34 家品牌档案、消费工具、客户端平台指南、知识库及可信度中心的规范入口链接。
shortTitle: 网站地图
categoryLabel: 全站导览 · Sitemap
sourceStatus: user_supplied
sourceLabel: 全站路由汇总
schemaType: CollectionPage
publishedAt: "2026-12-10"
updatedAt: "2026-12-10"
---

<script setup>
import { brandsData } from '../.vitepress/theme/utils/data';
const featured = brandsData.filter(b => b.isCommercialFeatured);
const others = brandsData.filter(b => !b.isCommercialFeatured);
</script>

# 机场翻全站 HTML 网站地图

> 本地图按用户决策路径与七大特色栏目组织全站全部公开规范页面，便于访客与搜索引擎一次直达任意页面。

## 一、七大核心栏目与实用工具

- **首页与全站搜索**：[机场翻首页](/) · [全站中文搜索](/search/)
- **F-Find 机场精选**：[综合机场推荐](/recommend/) · [多维机场排行榜](/recommend/ranking/) · [全部 34 家品牌数据库](/brands/)
- **F-Fare 套餐研究**：[套餐研究总览](/pricing/) · [五维价格排行](/pricing/ranking/) · [低预算/便宜机场](/pricing/budget/) · [月付专题](/pricing/monthly/) · [年付专题](/pricing/yearly/) · [不限时流量专题](/pricing/one-time/)
- **F-Folio 品牌深评**：[品牌深度评测中心](/reviews/)
- **F-Flip 换机场**：[品牌替代与平替研究](/switch/) · [换机场前检查工具](/switch/checklist/)
- **F-Facts 对比与证据**：[对比实验室](/compare/) · [事实证据与风险情报](/evidence/)
- **F-Guide 翻阅指南**：[新手入门指南](/guides/) · [订阅与迁移实务](/guides/subscription-and-migration/) · [网络技术百科](/network/) · [故障诊断手册](/diagnostics/)
- **代理客户端（28 份）**：[客户端知识库总览](/clients/) · [Windows](/clients/windows/) · [macOS](/clients/macos/) · [Android](/clients/android/) · [iOS/iPadOS](/clients/ios/) · [Linux & OpenWrt](/clients/linux-openwrt/)
- **F-Free AI 与免费资源**：[AI 工具中心（45 份）](/ai/) · [免费资源分享中心（48 份）](/resources/)

## 二、重点商业推荐品牌（01 – 15）

<ul>
  <li v-for="b in featured" :key="b.slug">
    <a :href="`/brands/${b.slug}/`">#{{ String(b.commercialOrder).padStart(2, '0') }} {{ b.name }}（{{ b.tierLabel }}）</a>
  </li>
</ul>

## 三、常规收录与历史留档品牌（16 – 34）

<ul>
  <li v-for="b in others" :key="b.slug">
    <a :href="`/brands/${b.slug}/`">#{{ String(b.commercialOrder).padStart(2, '0') }} {{ b.name }}（{{ b.tierLabel }}）</a>
  </li>
</ul>

## 四、可信度与站点合规中心

- [关于机场翻](/about/) · [研究方法论](/methodology/) · [编辑原则](/editorial-policy/) · [商业推广说明](/disclosure/)
- [隐私政策](/privacy/) · [服务条款](/terms/) · [免责声明](/disclaimer/) · [联系方式](/contact/) · [内容纠错](/corrections/) · [网站更新记录](/changelog/)
