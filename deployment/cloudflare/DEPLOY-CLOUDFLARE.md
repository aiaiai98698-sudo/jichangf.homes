# Cloudflare Pages 备用部署指南与上线后核查清单（仅作本地预备，未执行线上发布）

## 1. 构建与零配置环境规范
1. **Node 版本自动匹配**：根目录已内置 `.node-version`（`22`）及 `package.json` `"engines": { "node": ">=20.0.0" }`，Cloudflare Pages 自动选用 Node 22。
2. **构建命令与输出目录**：
   - **Production（获得正式上线授权后）**：环境变量设 `SITE_INDEXABLE=true`，Build command 为 `npm run build`，Build output directory 为 `docs/.vitepress/dist`。
   - **Preview（默认开发与预审分支）**：**不要设置** `SITE_INDEXABLE=true`，保留默认 `indexable: false`（全站输出 `noindex,nofollow` 与 `Disallow: /`），并建议在 Cloudflare Zero Trust / Access 开启预览鉴权保护。
3. **响应头策略（`docs/public/_headers`）**：
   - 构建时自动拷贝至 `docs/.vitepress/dist/_headers`。
   - 已配置 `X-Content-Type-Options: nosniff`、`X-Frame-Options: SAMEORIGIN`、`Referrer-Policy`、`Permissions-Policy`，`/robots.txt` 300 秒缓存，`/sitemap.xml` 与 `/rss.xml` `max-age=0`，`/assets/*` immutable 缓存，且**绝不注入 `X-Robots-Tag: noindex`**。

## 2. 路由与 404 核查要点
- Cloudflare Pages 对 `docs/.vitepress/dist/404.html` 原生返回 `HTTP 404`（不做全站首页 200 fallback）。
- 请在 Cloudflare Dashboard 确认：已开启 **Always Use HTTPS**，且针对 `www.jichangf.homes` 配置单跳 301 Redirect Rule 至 `https://jichangf.homes`。

## 3. 上线后核查命令与回退方案
```bash
curl -sSI https://jichangf.homes/
curl -sSI https://jichangf.homes/sitemap.xml
curl -sS https://jichangf.homes/robots.txt
curl -sSI https://jichangf.homes/non-existent-check-404
```
- 若上线后发现异常，直接在 Cloudflare Pages → Deployments 对上一个正常版本点击 **Rollback to this deployment** 即可秒级回退。
