# Cloudflare Pages 零配置自动部署指南

## 1. 控制台填写参数（零配置直连 GitHub `main` 分支）
- **框架预设**：`无`
- **构建命令（Build command）**：`npm run build`
- **构建输出目录（Build output directory）**：`docs/.vitepress/dist`
- **根目录**：留空

## 2. Node 版本与默认索引行为
1. **自动选中 Node 22**：仓库根目录已提交 `.node-version`（`22`）及 `package.json` `"engines": { "node": ">=20.0.0" }`，Cloudflare Pages 无需手动设置即可使用 Node 22 构建。
2. **默认生产收录（`indexable: true`）**：`npm run build` 默认产出生产配置（`Allow: /`、72 个规范页 `index,follow`、`/search/` 与 `404.html` `noindex,nofollow`、完整 72 条 `sitemap.xml` 与 `rss.xml`）。
3. **Preview 分支锁定（可选）**：若不希望预览分支被搜索引擎收录，可在 Cloudflare Pages → **设置 → 环境变量 → 预览（Preview）** 中添加 `SITE_INDEXABLE=false`（或 `INDEXABLE=false`），并建议开启 Cloudflare Access 访问控制。

## 3. 安全与缓存响应头（`docs/public/_headers`）
- 构建时自动拷贝至 `docs/.vitepress/dist/_headers`。
- 已配置 `X-Content-Type-Options: nosniff`、`X-Frame-Options: SAMEORIGIN`、`Referrer-Policy`、`Permissions-Policy`，`/robots.txt` 300 秒缓存，`/sitemap.xml` 与 `/rss.xml` `max-age=0`，`/assets/*` immutable 缓存，且**绝不注入 `X-Robots-Tag: noindex`**。

## 4. 自定义域与 HTTPS 跳转
- 在 Cloudflare Pages 项目的「自定义域」绑定 `jichangf.homes`（及 `www.jichangf.homes`），确保开启 **Always Use HTTPS**，并将 `www.jichangf.homes` 单跳 301 重定向至 `https://jichangf.homes`。

## 5. 部署后核查命令与回退方案
```bash
curl -sSI https://jichangf.homes/
curl -sSI https://jichangf.homes/sitemap.xml
curl -sS https://jichangf.homes/robots.txt
curl -sSI https://jichangf.homes/non-existent-check-404
```
- 如线上发现异常，直接在 Cloudflare Pages → **Deployments** 对上一版本点击 **Rollback to this deployment** 即可回退。
