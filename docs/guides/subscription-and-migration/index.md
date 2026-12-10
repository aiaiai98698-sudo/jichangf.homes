---
title: 订阅导入、分流配置与客户端迁移实务指南
seoTitle: 机场订阅教程与客户端迁移：Clash配置导入、Override覆写与零停机切换
h1: 订阅导入与客户端迁移实务：安全更换机场配置而不丢失分流规则
description: 深入解析 Clash YAML、Base64 URI 与 sing-box JSON 三种主流订阅格式，提供可直接复用的 Mihomo/Clash 通用分流与 override 覆写 YAML 范例、订阅链接安全防泄露规范、新旧机场零停机切换 6 步 SOP、常见格式报错对照表及 10 题深度 FAQ。
shortTitle: 订阅与迁移实务
categoryLabel: F-Guide · 订阅迁移
sourceStatus: user_supplied
sourceLabel: 客户端知识库 V2.0
schemaType: TechArticle
publishedAt: "2026-12-10"
updatedAt: "2026-12-10"
faqs:
  - q: 更换新机场时，需要卸载原来的 Clash 或 Shadowrocket 客户端吗？
    a: 通常不需要。只要新机场明确提供通用第三方订阅支持（如光速云支持 Clash 与 Shadowrocket、小明 Cloud 支持第三方订阅），您只需在客户端“配置/订阅”列表保留旧配置作为可回滚备份，再新建一条新订阅配置即可随时切换对照，无需卸载重装软件。
  - q: 为什么有些机场的订阅链接复制到客户端后提示格式不兼容或解析失败？
    a: 常见原因包括三类：一是客户端与订阅格式错配（如将纯 Base64 节点合集导入仅接受 Clash YAML 的客户端，或反之）；二是该品牌或套餐根本未开放通用第三方订阅（例如隐形人不提供订阅链接、快狸仅限一次性套餐开放第三方订阅）；三是订阅链接本身存在首尾空格、被临时拦截返回 HTML 报错页，或包含旧版本内核尚未支持的传输参数。
  - q: Clash YAML、Base64 URI 和 sing-box JSON 三种订阅格式最核心的区别是什么？
    a: Base64 URI 仅包含加密传输的节点地址、端口与密钥列表，不包含本地分流规则；Clash YAML 是面向 Mihomo 等内核的完整配置文本，同时打包了节点列表、策略组与分流规则；sing-box JSON 则是采用强类型结构化 JSON 格式的新一代配置标准，原生适配 sing-box 官方系客户端与 HomeProxy 等生态。
  - q: 为什么在更新订阅后，自己之前写的国内直连或公司内网规则会消失？
    a: 因为直接从机场面板拉取的远程配置文件会在每次更新订阅时被整体覆盖替换。如果您直接手动修改已下载的远程配置文件，下次刷新订阅就会丢失全部自定义修改。正确做法是在 Clash Verge Rev 或 Clash Party 中使用全局覆写或独立订阅的 Override 脚本，将私有网段与定制规则注入配置头部。
  - q: 把机场订阅链接粘贴到网上的在线订阅转换网站安全吗？
    a: 存在明显的安全与流量被盗风险。订阅链接相当于您的账户身份令牌与流量提取凭证，任何第三方在线订阅转换服务器在为您转码的瞬间都能完整读取、记录甚至缓存您的真实订阅 URL 与节点明细。除确认信任的自托管开源转换服务外，切勿向来历不明的公开网页提交个人订阅地址。
  - q: 如果机场只提供 Base64 节点链接，想在 Clash Verge Rev 里使用分流规则怎么办？
    a: 现代基于 Mihomo 内核的客户端（如 Clash Verge Rev、FlClash、Clash Party）部分已内置对常见节点格式或客户端侧转换的支持，也可在机场官网面板优先查找是否提供专用 Clash 订阅出口。若确需将纯节点列表转换为带规则的 Clash YAML，建议在本地或受控私有环境中完成解析，而非随意上传至陌生在线转换站。
  - q: 订阅链接不慎泄露或被他人转发后，应该如何紧急补救？
    a: 请立即登录机场官网控制台，找到“重置订阅链接”或“重置 UUID / 节点密码”按钮执行一次性吊销操作。执行重置后，旧订阅地址与先前生成的节点密钥会立即失效，您只需将新生成的订阅链接重新导入自己名下的可信设备即可恢复安全状态。
  - q: 为什么在客户端点击“更新订阅”时提示 SSL 错误或连接超时？
    a: 这通常说明原订阅托管域名在您当前的本地网络环境中遭遇 DNS 污染或临时阻断，或者本地计算机系统时间与标准时间偏差过大导致 TLS 证书验证失败。可先检查系统时钟是否开启自动同步，再尝试开启现有可用节点并启用客户端“更新时通过代理拉取”，或登录官网面板核对最新备用订阅域名。
  - q: 从旧机场切换到新机场时，如何做到工作与学习零停机无缝过渡？
    a: 遵循“先并存、再验证、后切换、留备份”原则：在旧机场剩余流量耗尽前提前引入新订阅并命名为独立配置组，在系统代理模式下完成节点连通性、晚高峰表现与内网直连核查，利用 Override 复用既有自定义规则后切换默认激活配置，待稳定运行至少一周后再考虑停用旧配置。
  - q: 迁移到新机场后节点能延迟测速，但打开特定网页仍提示报错或走错了流量怎么排查？
    a: 这通常由本地 DNS 缓存未刷新、规则匹配顺序冲突或客户端未正确接管系统代理与 TUN 路由引起。请先确认客户端分流模式处于“规则模式”而非“直连”，在规则命中日志中核对目标域名实际命中的规则与出口策略组，必要时刷新系统 DNS 缓存并关闭浏览器自带的冲突代理扩展。
---

# 订阅导入与客户端迁移实务：安全更换机场配置而不丢失分流规则

> **核心结论（Answer-First）：** 更换机场或跨设备迁移配置时，**不要卸载客户端，也不要直接覆盖旧配置**。安全迁移建立在三项原则上：第一，核实目标品牌与所购套餐是否明确开放第三方通用订阅；第二，对齐 `Clash YAML`、`Base64 URI` 与 `sing-box JSON` 三种订阅格式与客户端内核；第三，用 **Override 覆写机制**将国内直连、公司内网与私有网段规则和远程订阅彻底解耦。配合本文提供的 YAML 覆写范例与 6 步零停机切换 SOP，可随时在数分钟内安全比对多家服务而不丢失本地规则。

本篇是机场翻（JichangF）的 **L2 订阅与迁移实战手册**。若尚未完成预算与品牌初筛，建议先阅读 [F-Guide 翻阅入门指南](/guides/) 或使用 [F-Flip 换机场前检查工具](/switch/checklist/) 测算剩余账期。

---

## 一、三大主流订阅格式深度剖析与内核映射表

导入订阅提示“格式错误”或“节点为空”，通常是拿错了与本地内核不匹配的订阅格式。机场后台提供的不同订阅按钮，返回的底层数据结构截然不同。

### 1. Clash YAML 格式（规则与节点一体化的声明式配置）

`Clash YAML` 面向经典 Clash 与现代 `Mihomo`（原 Clash.Meta）内核，以缩进敏感的 YAML 文本将 **基础运行参数、节点列表、策略组、远程规则集与路由规则** 打包在同一份配置中。

- **优势**：自带机场编排好的地区策略组（如香港自动测速、AI 专线组）与分流规则，导入即可实现国内外精细分流。
- **注意要点**：YAML 严格依赖两空格缩进，禁止混用 Tab 制表符；早期原版 Clash 内核早已停更，现代机场下发的 `VLESS + Reality`、`Hysteria 2` 参数必须由搭载 `Mihomo` 内核的新客户端（如 `Clash Verge Rev`、`FlClash`、`Clash Party`、`Clash Mi`、`Clash Meta for Android`、`OpenClash`、`Nikki`）解析。

### 2. Base64 URI 节点集格式（纯节点连接参数串）

浏览器直接打开此类订阅链接，看到的是一段连续 Base64 编码字符串，解码后是由 `vless://`、`trojan://`、`ss://`、`vmess://` 或 `hy2://` 构成的逐行节点链接。

- **优势**：体积轻量、协议参数直观，适合多核心节点管理工具批量拉取与单节点参数编辑（如 `v2rayN`、`v2rayNG`、`v2rayA`、`PassWall2` 与 `Shadowrocket`）。
- **注意要点**：纯 Base64 URI **只包含节点，不附带策略组与分流规则**。国内直连与境外代理判断完全由客户端内置路由数据库（`geosite:cn` / `geoip:cn`）决定，若客户端未开启内置绕过大陆规则，就会误把国内网站全部送入代理节点。

### 3. sing-box JSON 格式（强类型结构化全端配置）

随着 `sing-box` 内核在全平台推广，越来越多服务端直接下发结构化 `.json` 配置。它把 `inbounds`、`outbounds`、`route`、`dns` 与控制接口以严格 JSON Schema 组织，并用高效率 `.srs` 二进制规则集取代大体积文本规则。

- **优势**：内存开销低、跨端配置统一（适配 `sing-box` 官方系 SFI/SFM/SFA/Desktop、`Karing`、`Hiddify` 及 ImmortalWrt 上的 `HomeProxy`）。
- **注意要点**：`sing-box` 大版本间偶有配置字段迁移（如 DNS 或嗅探参数变更），若机场模板与客户端内置核心版本跨度过大，会触发 JSON Schema 校验报错。

### 4. 主流客户端与订阅格式映射速查表

| 订阅返回格式 | 核心数据结构 | 适配底层内核 | 推荐对应客户端（核自全站 28 份档案） |
|---|---|---|---|
| **Clash YAML** | 缩进文本（节点 + 策略组 + 规则） | Mihomo（Clash.Meta） | Clash Verge Rev、FlClash、Clash Party、Clash Nyanpasu、Clash Mi、Clash Meta for Android、Stash（部分扩展）、OpenClash、Nikki |
| **Base64 URI** | 编码后的逐行节点串（仅含节点） | Xray-core / v2fly / 多核混合解析 | v2rayN、v2rayNG、v2rayA、Shadowrocket、Streisand、OneClick、Hiddify、PassWall2 |
| **sing-box JSON** | 强类型 JSON（入站/出站/DNS/规则） | sing-box | sing-box for Desktop / Android / iOS / macOS、Karing、Hiddify、v2rayN（sing-box 核心模式）、HomeProxy |

---

## 二、品牌订阅政策核查：哪些品牌不可直接套用通用迁移？

迁移前务必确认**支持通用协议不等于开放第三方订阅**。结合全站 34 家机场档案公开政策，先按三类过滤：

1. **明确记载开放第三方订阅的品牌**：[光速云](/brands/guangsuyun/) 明确支持自研客户端及 Clash、Shadowrocket 订阅；[小明 Cloud](/brands/xiaoming-cloud/) 列出支持 Clash、Shadowrocket 第三方订阅；[大佬云](/brands/dalaoyun/)、[极连云](/brands/jilianyun/)、[速界](/brands/speedworld/)、[光年梯](/brands/guangnianti/)、[可信云](/brands/kexinyun/)、[梯子云](/brands/tiziyun/) 等亦记录有第三方订阅路线（具体软件名单需购后面板核实）。
2. **按套餐限制或资料存在冲突的品牌**：[快狸](/brands/kuaili/) 明确限制“Clash 与 Shadowrocket 第三方订阅仅限一次性套餐”，常规月付档不保证通用导入；[无忧链接](/brands/worryfree/) 与 [Firefly](/brands/firefly/) 原始资料对订阅支持存在前后表述差异，购买前须在最新官网核实。
3. **主打专属客户端且不提供订阅链接的品牌**：[隐形人](/brands/invisible/)、[灵猫网络](/brands/civetnet/)、[闪跃](/brands/flashleap/)、[全球云](/brands/globalcloud/) 与 [SOGO云](/brands/sogoyun/) 均在档案中明确注明**不提供订阅链接**；[飞猫云](/brands/flycat/) 标注不默认兼容 Clash；[暮光加速](/brands/twilight/) 与 [二猫云](/brands/ermaoyun/) 通用订阅支持范围尚未确认。这类品牌无法通过 URL 迁入 Clash 或 OpenWrt 软路由。

---

## 三、真实可用的 Clash / Mihomo 通用分流与 Override 覆写 YAML 范例

更换机场最常见的痛点是：**每次点更新订阅，手动修改过的公司内网、NAS 与国内直连规则就被远程文件整体冲掉**。现代 `Clash Verge Rev` 与 `Clash Party` 提供的 **Override（YAML Merge / Script 覆写）** 能把自定义规则独立保存并在加载时自动注入配置顶部，实现跨机场永久复用。

### 1. 标准 Clash / Mihomo 基础参数与 DNS 分流骨架

以下为脱敏后的通用配置骨架，可用于自查远程配置文件结构或排查 Fake-IP 与内网解析冲突：

```yaml
# 基础端口与分流模式（避免与本地其他软件冲突）
mixed-port: 7897
allow-lan: false
mode: rule
log-level: info
ipv6: false

# 域名嗅探与 Fake-IP DNS 分流参考
sniffer:
  enable: true
  sniff:
    HTTP:
      ports: [80, 8080-8880]
      override-destination: true
    TLS:
      ports: [443, 8443]
    QUIC:
      ports: [443]

dns:
  enable: true
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "localhost.ptlogin2.qq.com"
    - "+.stun.*.*"
    - "+.msftconnecttest.com"
    - "+.msftncsi.com"
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query
```

### 2. 实战范例：全局 / 单订阅 Merge 覆写模板（含私有网段与规则集）

在 `Clash Verge Rev`「订阅 → 右键编辑扩展覆写（Merge）」或「覆写」新建全局 Merge 规则中粘贴以下配置。它利用 Mihomo 的 `prepend-rules` 语法，把局域网、私有地址段、企业内网域名及国内高流量网盘优先置顶直连，再叠加标准 `.mrs` 规则集：

```yaml
# ============================================================
# Mihomo / Clash Verge Rev 安全分流覆写模板 (Merge YAML)
# 无论机场订阅如何刷新，始终确保私有网段与内网直连规则置顶生效
# ============================================================

prepend-rules:
  # --- 本地回环与局域网保留网段强制直连 ---
  - DOMAIN-SUFFIX,local,DIRECT
  - DOMAIN-SUFFIX,lan,DIRECT
  - DOMAIN-SUFFIX,internal,DIRECT
  - IP-CIDR,127.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,172.16.0.0/12,DIRECT,no-resolve
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  - IP-CIDR,100.64.0.0/10,DIRECT,no-resolve
  - IP-CIDR,169.254.0.0/16,DIRECT,no-resolve
  - IP-CIDR6,fe80::/10,DIRECT,no-resolve
  - IP-CIDR6,fc00::/7,DIRECT,no-resolve

  # --- 企业内网与本地组网直连示例（按需替换为实际域名与进程）---
  - DOMAIN-SUFFIX,corp.example.com,DIRECT
  - DOMAIN-SUFFIX,gitlab.internal.net,DIRECT
  - PROCESS-NAME,tailscaled.exe,DIRECT
  - PROCESS-NAME,zerotier-one_x64.exe,DIRECT

  # --- 高带宽国内云盘直连保护，避免误耗机场付费流量 ---
  - DOMAIN-SUFFIX,baidupcs.com,DIRECT
  - DOMAIN-SUFFIX,aliyundrive.com,DIRECT
  - DOMAIN-SUFFIX,alipan.com,DIRECT
  - DOMAIN-SUFFIX,steamserver.net,DIRECT

  # --- 引用补充规则集（将目标名对齐为订阅内实际策略组名）---
  - RULE-SET,dev-tools,🚀 节点选择

rule-providers:
  dev-tools:
    type: http
    behavior: domain
    format: mrs
    interval: 86400
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/category-dev.mrs"
    path: ./ruleset/category-dev.mrs
```

### 3. 规则校验要点与跨机场 JavaScript Script 覆写范例

- **策略组名必须对齐**：涉及自定义规则指向代理组时（如上例 `🚀 节点选择`），需核对新机场 YAML 中 `proxy-groups:` 的真实名称（有的命名为 `Proxy` 或 `节点选择`）；涉及直连或拦截请始终使用内置关键字 `DIRECT` / `REJECT`。
- **保留 `,no-resolve` 参数**：所有 `IP-CIDR` 直连规则加上 `no-resolve` 可避免解析域名反查 IP，防止内网延迟升高。
- **跨机场动态自适应（Script 覆写）**：如果您同时订阅了两三家不同命名风格的机场（例如 A 机场主组叫 `Proxy`，B 机场叫 `🚀 节点选择`），静态 YAML 很容易报组名缺失。在 `Clash Verge Rev` 中可以改用全局 JavaScript 扩展脚本，动态读取订阅第一个代理组名称并自动往规则头部插入私有网段直连与公司内网规则：

```javascript
// Clash Verge Rev 全局 Script 覆写示例：动态适配任意机场主策略组
function main(config) {
  const firstGroup = config['proxy-groups']?.[0]?.name || 'DIRECT';
  const customRules = [
    'DOMAIN-SUFFIX,corp.example.com,DIRECT',
    'DOMAIN-SUFFIX,local,DIRECT',
    'IP-CIDR,192.168.0.0/16,DIRECT,no-resolve',
    'IP-CIDR,10.0.0.0/8,DIRECT,no-resolve',
    'IP-CIDR,172.16.0.0/12,DIRECT,no-resolve',
    `DOMAIN-SUFFIX,github.com,${firstGroup}`
  ];
  config.rules = [...customRules, ...(config.rules || [])];
  return config;
}
```

### 4. 多端同步迁移时的配置差异要点

当您把新机场订阅从电脑端同步到手机端与软路由时，切忌直接把桌面端的完整导出配置原封不动塞进路由器：桌面端常用的 `PROCESS-NAME` 进程名规则在 `OpenClash` 或 `iOS` 端通常不生效或不被支持，且软路由的内存容量有限，建议使用轻量化 `.mrs` 二进制规则集替换庞大文本列表，并在移动端关闭高功耗的频繁测速轮询。

---

## 四、订阅地址防泄露与自托管转换安全警示

订阅链接 URL 中包含高熵 `token`（如 `?token=xxxxxx`）。任何人掌握完整 URL，无需账号密码即可拉取您的全部节点信息并消耗套餐额度，**其安全敏感度等同于 API 私钥与账户密码**。

### 五大高危操作与安全警示

1. **严禁向陌生在线订阅转换站提交订阅链接**：网上的免费 `subconverter` 公共网页在为您转换 Clash 或 sing-box 格式的瞬间，服务器日志即可完整获取您的原始订阅 URL。若遇恶意运维站点，不仅面临流量盗刷，还可能被暗中篡改返回配置中的 DNS 或路由。**正确做法**：优先选用机场官方面板原生输出，或使用 `Clash Verge Rev` / `Karing` / `Hiddify` 的本地解析能力；确需转换时，仅在自己电脑本地或受控私有服务器上自托管开源转换程序，绝不上传至来历不明的第三方网页。
2. **截图排查时涂黑地址栏与 token**：向客服或社区反馈错误截图前，务必打码订阅域名与完整查询参数。
3. **禁止将完整配置文件上传公开仓库或在线剪贴板**：云同步配置目录时使用加密或私有存储，勿直接推送至公开 Git 仓库。
4. **避免经由不可信免费节点明文拉取主订阅**：防止中间节点截获或篡改配置返回包。
5. **疑遭泄露立即执行控制台重置**：只修改面板登录密码无法废除已外泄的订阅 URL，必须在控制台点击 **重置订阅链接 / 重置 UUID** 使旧令牌立刻失效。

---

## 五、新旧机场零停机切换 6 步标准作业程序（SOP）

更换主力服务或引入备用机场时，按以下 6 步执行可确保工作不断线、规则零丢失且随时可回退：

1. **只增不删保留旧配置**：在新机场验证稳定前，切勿删除旧配置或卸载客户端，保留现有 `Override` 规则。
2. **核对新机场格式并复制对应链接**：按第 1 节速查表在官网控制台选择对应入口（Clash YAML / Base64 URI / sing-box JSON）。
3. **新建独立配置槽位导入**：点击「新建配置 / 从 URL 导入」并命名为清晰标签（如 `新品牌-2026-12`），切忌直接修改覆盖旧配置 URL；导入后检查节点数量、地区分布与 `×1` / `×2` 倍率标注，并挂载已验证的 `Override` 覆写。
4. **先系统代理、后 TUN 分层校验**：激活新配置后，先用系统代理测试常规网页分流；随后打开客户端「请求日志」核查内网域名与 `192.168.x.x` 是否命中 `DIRECT`；最后按需开启 TUN 验证命令行工具（`git`、`curl`）连通性。
5. **跨时段并发观察**：在旧订阅到期前保持并存 3–7 天，重点于每日 20:30–23:00 晚高峰对比新旧配置响应与长连接稳定性，不以白昼单次测速下结论。
6. **主备归档收尾**：验证稳定后设为默认启动配置；若旧机场为不限时一次性总量包，建议继续留作应急备用线，一键即可双击切回。

---

## 六、常见订阅导入与格式报错对照表

| 客户端报错现象 | 核心技术原因 | 精准可逆排查动作 |
|---|---|---|
| **YAML parse error / bad indentation** | 误把 Base64 文本或网页 HTML 当成 YAML 导入，或手动修改 Override 缩进错位、混入 Tab 制表符。 | 用编辑器核实返回值是否以 `proxies:` 等 YAML 字段开头；排查 Override 缩进是否为两空格且无 Tab。 |
| **Failed to fetch / SSL handshake failed** | URL 首尾带空格；原订阅域名在当地网络受 DNS 干扰；本地系统时间偏差超过 1–2 分钟导致 TLS 校验失败。 | 核对无多余空格；开启系统时间自动同步；先开现有节点并勾选“通过代理更新订阅”，或查看官网最新备用域名。 |
| **返回 401 / 403 / 404 或提示无权获取** | 套餐过期、流量用尽、链接曾被重置，或该品牌/档位不开放第三方订阅（如快狸月付档或隐形人）。 | 登录官网核实套餐余量与最新链接；对照第 2 节核查品牌第三方订阅开放条件。 |
| **导入成功但节点列表为 0** | 客户端内核过旧无法识别 `VLESS` / `Hysteria 2` 等新协议参数，或选错了订阅类型。 | 升级至 `Mihomo`、`Xray-core` 或 `sing-box` 最新官方客户端，停用已归档或停更老软件。 |
| **sing-box 报 `unknown field` 错误** | 机场下发的 JSON 模板与本地客户端内置 sing-box 主版本存在字段兼容跨度。 | 核对官方文档升级客户端版本，或尝试在支持多格式适配的 `Karing` / `Hiddify` 中导入测试。 |
| **提示 `proxy-group not found`** | 自定义 Override 引用的策略组名与新机场实际组名不一致。 | 查看新订阅 `proxy-groups:` 中的真实命名并同步修改 Override，直连统一写 `DIRECT`。 |
| **开启后本地开发端口或内网打不开** | 机场下发规则或 `fake-ip` 劫持了内网私有域名。 | 将 `10.0.0.0/8`、`172.16.0.0/12`、`192.168.0.0/16` 加入 `prepend-rules` 顶部直连，内网域加入 `fake-ip-filter`。 |
| **全部节点延迟显示 `-1` 或超时** | 系统时钟错误、安全软件隔离内核、流量耗尽或未授权 TUN 冲突。 | 按 [网络故障诊断手册](/diagnostics/) 顺序核对时间、Defender 隔离记录并先关 TUN 测试系统代理。 |

---

## 常见问题解答（AEO / FAQ）

### 更换新机场时，需要卸载原来的 Clash 或 Shadowrocket 客户端吗？

通常不需要。只要新机场明确提供通用第三方订阅支持（如光速云支持 Clash 与 Shadowrocket、小明 Cloud 支持第三方订阅），您只需在客户端“配置/订阅”列表保留旧配置作为可回滚备份，再新建一条新订阅配置即可随时切换对照，无需卸载重装软件。

### 为什么有些机场的订阅链接复制到客户端后提示格式不兼容或解析失败？

常见原因包括三类：一是客户端与订阅格式错配（如将纯 Base64 节点合集导入仅接受 Clash YAML 的客户端，或反之）；二是该品牌或套餐根本未开放通用第三方订阅（例如隐形人不提供订阅链接、快狸仅限一次性套餐开放第三方订阅）；三是订阅链接本身存在首尾空格、被临时拦截返回 HTML 报错页，或包含旧版本内核尚未支持的传输参数。

### Clash YAML、Base64 URI 和 sing-box JSON 三种订阅格式最核心的区别是什么？

Base64 URI 仅包含加密传输的节点地址、端口与密钥列表，不包含本地分流规则；Clash YAML 是面向 Mihomo 等内核的完整配置文本，同时打包了节点列表、策略组与分流规则；sing-box JSON 则是采用强类型结构化 JSON 格式的新一代配置标准，原生适配 sing-box 官方系客户端与 HomeProxy 等生态。

### 为什么在更新订阅后，自己之前写的国内直连或公司内网规则会消失？

因为直接从机场面板拉取的远程配置文件会在每次更新订阅时被整体覆盖替换。如果您直接手动修改已下载的远程配置文件，下次刷新订阅就会丢失全部自定义修改。正确做法是在 Clash Verge Rev 或 Clash Party 中使用全局覆写或独立订阅的 Override 脚本，将私有网段与定制规则注入配置头部。

### 把机场订阅链接粘贴到网上的在线订阅转换网站安全吗？

存在明显的安全与流量被盗风险。订阅链接相当于您的账户身份令牌与流量提取凭证，任何第三方在线订阅转换服务器在为您转码的瞬间都能完整读取、记录甚至缓存您的真实订阅 URL 与节点明细。除确认信任的自托管开源转换服务外，切勿向来历不明的公开网页提交个人订阅地址。

### 如果机场只提供 Base64 节点链接，想在 Clash Verge Rev 里使用分流规则怎么办？

现代基于 Mihomo 内核的客户端（如 Clash Verge Rev、FlClash、Clash Party）部分已内置对常见节点格式或客户端侧转换的支持，也可在机场官网面板优先查找是否提供专用 Clash 订阅出口。若确需将纯节点列表转换为带规则的 Clash YAML，建议在本地或受控私有环境中完成解析，而非随意上传至陌生在线转换站。

### 订阅链接不慎泄露或被他人转发后，应该如何紧急补救？

请立即登录机场官网控制台，找到“重置订阅链接”或“重置 UUID / 节点密码”按钮执行一次性吊销操作。执行重置后，旧订阅地址与先前生成的节点密钥会立即失效，您只需将新生成的订阅链接重新导入自己名下的可信设备即可恢复安全状态。

### 为什么在客户端点击“更新订阅”时提示 SSL 错误或连接超时？

这通常说明原订阅托管域名在您当前的本地网络环境中遭遇 DNS 污染或临时阻断，或者本地计算机系统时间与标准时间偏差过大导致 TLS 证书验证失败。可先检查系统时钟是否开启自动同步，再尝试开启现有可用节点并启用客户端“更新时通过代理拉取”，或登录官网面板核对最新备用订阅域名。

### 从旧机场切换到新机场时，如何做到工作与学习零停机无缝过渡？

遵循“先并存、再验证、后切换、留备份”原则：在旧机场剩余流量耗尽前提前引入新订阅并命名为独立配置组，在系统代理模式下完成节点连通性、晚高峰表现与内网直连核查，利用 Override 复用既有自定义规则后切换默认激活配置，待稳定运行至少一周后再考虑停用旧配置。

### 迁移到新机场后节点能延迟测速，但打开特定网页仍提示报错或走错了流量怎么排查？

这通常由本地 DNS 缓存未刷新、规则匹配顺序冲突或客户端未正确接管系统代理与 TUN 路由引起。请先确认客户端分流模式处于“规则模式”而非“直连”，在规则命中日志中核对目标域名实际命中的规则与出口策略组，必要时刷新系统 DNS 缓存并关闭浏览器自带的冲突代理扩展。
