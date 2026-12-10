# ARCHITECTURE｜技术架构与内容集群

## 1. 技术栈与目录结构
- **框架**：VitePress + Vue 3 + TypeScript + Markdown
- **全文检索**：Pagefind（静态构建后基于 `--force-language zh` 生成中文分词索引）
- **结构化数据**：`data/*.json`（构建时导入与客户端工具共享）
- **项目配置**：`config/site.ts`（统一管理域名、商业排序、`indexable` 开关、导航）
- **主题目录**：`docs/.vitepress/theme/`（`FolioHeader`、`FolioFooter`、`HomeFolio`、品牌/价格/图表/消费工具组件）
- **部署目标**：Apache（首选，`deployment/apache/`）+ Cloudflare Pages（备用，`docs/public/_headers` + `deployment/cloudflare/`）

## 2. 收敛后的核心路由体系
| 一级栏目 | 规范路径 | 承载工程 |
|---|---|---|
| 机场精选 | `/recommend/`, `/recommend/ranking/` | F-Find 综合推荐与分类排行 |
| 套餐研究 | `/pricing/`, `/pricing/ranking/`, `/pricing/budget/`, `/pricing/monthly/`, `/pricing/yearly/`, `/pricing/one-time/` | F-Fare 付款周期与成本分析 |
| 品牌深评 | `/reviews/` + `/brands/` + `/brands/{slug}/` (34家) | F-Folio 品牌档案与深度评测 |
| 换机场 | `/switch/`, `/switch/checklist/` | F-Flip 品牌替代与换机场检查工具 |
| 翻阅指南 | `/guides/`, `/guides/subscription-and-migration/`, `/clients/` (+5平台页), `/network/`, `/diagnostics/` | F-Guide 新手、客户端、线路与故障 |
| 资源集 | `/resources/`, `/ai/` | F-Free 48 份免费资源 + 45 份 AI 工具 |
| 对比实验室 | `/compare/`, `/evidence/` | F-Facts 横向比较、计算器与证据/风险台账 |
| 检索与可信度 | `/search/`, `/about/`, `/methodology/`, `/editorial-policy/`, `/disclosure/`, `/privacy/`, `/terms/`, `/disclaimer/`, `/contact/`, `/corrections/`, `/changelog/`, `/sitemap/` | 站内搜索与可信度中心 |
