# Apache 首选部署指南与上线后核查清单

## 1. 上线前准备
1. **构建产物目录**：`docs/.vitepress/dist/`（仅上传构建产物内容，**严禁上传** `reports/`、`data/`、`scripts/` 或 `.env`）。
2. **默认生产构建与预检**：
   ```bash
   npm run build
   npm run audit:prelaunch -- --prod-dist docs/.vitepress/dist
   ```
   *(若仅用于内网/预演环境且需关闭收录，请改用 `SITE_INDEXABLE=false npm run build`。)*
3. **部署到 Apache 2.4**：
   - 将 `docs/.vitepress/dist/` 下全部文件同步到站点 `DocumentRoot`（如 `/var/www/jichangf.homes/dist`）。
   - 将 `deployment/apache/.htaccess` 复制到站点根目录，或直接将规则合并进 `deployment/apache/jichangf.homes.conf` 对应 `<VirtualHost>`。
   - 确认启用模块：`mod_rewrite`、`mod_headers`、`mod_deflate`、`mod_mime`、`mod_dir`，并确保站点目录 `AllowOverride All`。
   - **重要校验项**：VitePress 目录型页面输出为 `dir/index.html`，Apache 应允许目录自动匹配 `/brands/guangsuyun/ -> index.html`（200 OK）；访问 `/brands/guangsuyun`（无尾斜杠）时由 `mod_dir` 返回 301 重定向至带斜杠规范地址，而不是误写重写死循环或全部跳回首页。

## 2. 上线后立即执行的只读 GET 核查
```bash
curl -sSI https://jichangf.homes/
curl -sS https://jichangf.homes/robots.txt
curl -sSI https://jichangf.homes/sitemap.xml
curl -sSI https://jichangf.homes/rss.xml
curl -sSI https://jichangf.homes/pagefind/pagefind.js
curl -sSI https://jichangf.homes/brands/guangsuyun/
curl -sSI https://jichangf.homes/non-existent-check-404
```
- **期望结果**：首页/频道/品牌 200 OK；`http://` 与 `www.` 301 跳转 `https://jichangf.homes`；`/sitemap.xml` `Content-Type` 含 `xml` 且列出 **72 条**规范 URL（不含 `/search/` 与 `404`）；`/robots.txt` 允许抓取且不含 `Disallow: /`；`/non-existent-check-404` 返回 **HTTP 404** 与定制 `404.html`；Pagefind `.pf_*` / `.wasm` 资产返回 200 OK。

## 3. 回退预案
- 发布前保留前一版 `dist/` 与原 `.htaccess` 快照；如生产发现意外 `noindex`、404 异常或路由死循环，立即恢复前一版目录并暂切回只读维护，复查问题后再重新发布。
