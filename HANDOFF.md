# HANDOFF｜项目运维与后续扩展交接手册

## 1. 日常维护命令（使用仓库相对路径与 Node.js >= 20）

- 增量更新源资料抽取（仅在获得原始 TXT 更新授权后使用）：
  ```bash
  JICHANGF_SOURCE_DIR="<知识资料目录>" npm run ingest
  npm run generate:brands
  ```
- 启动本地开发预览：
  ```bash
  npm run dev
  ```
- 执行完整构建（默认开发态 `indexable: false`）：
  ```bash
  npm run build
  ```
- 运行本地静态预览（默认 `4173` 端口）：
  ```bash
  npm run preview
  ```
- 运行全栈自动化验收（类型 + 构建 + 数据 + 内容 + 双态 SEO + Playwright 10 视口）：
  ```bash
  npm run verify
  ```

## 2. 上线切换索引开关流程（需先取得用户明确授权）

1. 在确认完成正式部署授权后，使用环境变量开启生产索引：
   ```bash
   SITE_INDEXABLE=true npm run build
   ```
2. 核对 `docs/.vitepress/dist/robots.txt` 已切换为 `Allow: /` 且指向 `https://jichangf.homes/sitemap.xml`，`sitemap.xml` 包含 73 条规范页面与逐页 `lastmod`。
3. 选用首选 Apache（参见 `deployment/apache/DEPLOY-APACHE.md`）或备用 Cloudflare Pages（参见 `deployment/cloudflare/DEPLOY-CLOUDFLARE.md`）上线。
4. 默认维护模式保持 `npm run indexnow`（`--dry-run` 安全预演）。

## 3. 禁止与注意事项

- 禁止将私人订阅地址、测试账号或本机绝对路径写入仓库。
- 禁止修改首页光速云固定四档顺序（极速版 → 量子版 → 轻量版 → 致敬斯诺克147永久套餐）或引入智能化自动推荐排序。
