---
title: macOS 苹果电脑代理客户端指南：Apple Silicon、Intel 与 Surge Mac 实战详解
seoTitle: macOS 机场客户端指南：Clash Verge Rev、Surge Mac、v2rayN 与 sing-box 实操
h1: macOS 代理客户端指南：Apple Silicon 与 Intel 架构选型、系统放行与终端代理实操
description: 覆盖 macOS 9 款主流代理客户端（Clash Verge Rev、v2rayN、FlClash、Surge Mac、sing-box 等），详解 arm64 选包、DMG 放行与终端代理排错。
shortTitle: macOS 客户端
categoryLabel: F-Guide · macOS 平台
sourceStatus: user_supplied
sourceLabel: 客户端知识库 V2.0
schemaType: TechArticle
publishedAt: "2026-12-10"
updatedAt: "2026-12-10"
faqs:
  - q: MacBook M1/M2/M3/M4 芯片下载 DMG 时应该选哪个版本？
    a: 搭载 Apple Silicon（M 系列）芯片的 Mac 应优先选择标有 arm64 或 aarch64 的原生安装包（或 Universal 通用包）；若误装 x86_64 版本虽然可能通过 Rosetta 运行，但网络性能与内存占用通常不如原生包。
  - q: 为什么在 macOS 上打开 GitHub 下载的开源代理客户端会提示“已损坏”或“无法验证开发者”？
    a: 多数开源个人维护项目未购买 Apple 开发者年度付费签名或未提交 Apple 公证（Notarization），下载后浏览器会为文件附加 com.apple.quarantine 检疫属性。核对官方仓库发布的 SHA256 哈希无误后，可通过系统设置「隐私与安全性」放行，或在终端执行 xattr 命令移除该包的检疫标记。
  - q: 已经在 iPhone 上购买了 Surge 5（iOS），在 Mac 上能免费使用 Surge Mac 吗？
    a: 不能。Surge Mac 与 Surge 5（iOS）属于完全独立的软件产品与授权体系，且 Surge Mac 不通过 Mac App Store 分发，需要前往开发者官网核对桌面端独立授权条件与安装包入口。
  - q: 开启了 Clash Verge Rev 的“系统代理”，为什么终端 curl、git 或 brew 依然直连甚至超时？
    a: macOS 的系统代理设置主要写入系统网络配置（供 Safari、Chrome 等遵循系统代理的图形浏览器读取），而多数终端命令行工具默认忽略系统代理。解决方式是在客户端开启增强模式（TUN 虚拟网卡），或在 shell 配置文件中显式导出 http_proxy、https_proxy 与 all_proxy 环境变量。
  - q: 如何通过命令行快速确认 macOS 当前的系统代理端口与 PAC 配置是否生效？
    a: 可以在终端执行 scutil --proxy 查看系统当前全局 HTTP/HTTPS/SOCKS 代理状态及端口，或配合 networksetup -getwebproxy 与 networksetup -getsecurewebproxy 检查指定网络接口（如 Wi-Fi）的代理绑定情况。
  - q: macOS 上开启 TUN 虚拟网卡模式时为什么经常提示需要输入开机密码或安装 Helper？
    a: 创建虚拟网卡（utun 设备）并接管系统级 IP 路由表属于高权限网络操作，普通用户进程无法直接修改底层路由。因此 Clash Verge Rev、Clash Nyanpasu 等客户端需要通过 macOS 特权辅助服务（Service Mode / Helper）完成一次授权后，才可稳定接管终端与全系统流量。
  - q: FlClash 与 Clash Mi、Clash Verge Rev 在 macOS 上同为 Mihomo 内核，主要区别是什么？
    a: 三者底层虽均围绕 Mihomo 规则引擎运转，但 UI 框架与跨平台侧重点不同：Clash Verge Rev 基于 Tauri 架构，桌面端覆写脚本与服务模式成熟；FlClash 基于 Flutter 构建，界面风格在桌面与安卓端高度统一；Clash Mi 同属轻量跨五端路线，适合追求简洁订阅管理的用户。
  - q: v2rayN 之前不是只有 Windows 版吗，现在 macOS 版怎么选内核与安装包？
    a: 现代版本的 v2rayN 已扩展支持 Windows、macOS 与 Linux 三大桌面平台，底层支持在 Xray-core 与 sing-box 等多核心间按节点需求切换。在 macOS 上下载时同样需要核对 arm64（M 系列）与 x64（Intel）对应发行资产，避免错装架构。
  - q: 机场提供了通用订阅链接，在 macOS 客户端都能直接导入使用吗？
    a: 不能保证。需要同时核对两点：其一，机场所购套餐是否开放第三方通用订阅导出权限（例如部分品牌仅特定套餐开放或仅支持自研客户端）；其二，订阅格式（Clash YAML、sing-box JSON 或通用 Base64）与所用客户端当前版本的解析能力是否匹配。
  - q: 卸载 macOS 代理客户端后，为什么浏览器依然提示无法连接互联网或代理拒绝连接？
    a: 这通常是客户端在异常退出或直接拖入废纸篓卸载前，未能自动清理 macOS 系统网络设置中的 HTTP/HTTPS 代理开关所致。此时打开「系统设置 → 网络 → Wi-Fi → 详细信息 → 代理」手动关闭残留开关，或使用 networksetup 命令清除代理即可恢复。
---

# macOS 代理客户端指南：Apple Silicon 与 Intel 架构选型、系统放行与终端代理实操

> **核心结论（Answer-First）：** 在 macOS 上部署代理客户端，决定稳定性与安全性的三大核心动作分别是：**选对芯片架构（Apple Silicon `arm64` 优先于 Rosetta 转译的 `x86_64`）**、**严守官方仓库与 SHA256 校验后再处理未公证 DMG 的 `com.apple.quarantine` 检疫属性**，以及**分清“系统代理（浏览器场景）”与“TUN 虚拟网卡 / 终端环境变量（Terminal、Git、Homebrew 场景）”的边界**。开源生态可优先对照 `Clash Verge Rev`、`v2rayN`、`FlClash`、`Clash Nyanpasu`、`Hiddify`、`Karing`、`Clash Mi` 与 `sing-box for macOS`；专业网络调试则需了解 `Surge Mac` 的官网独立分发与独立授权体系。

---

## 一、macOS 客户端全景对照：9 款主流软件定位、内核与官方入口

在查阅 [全平台 28 份代理客户端档案](/clients/) 后，当前面向 macOS 平台的主流合规客户端共有 **9 款**。需要注意的是，代理客户端本身只是本地流量调度与规则执行外壳，**不包含任何节点或机场服务**；能否顺利使用某家机场的套餐，仍取决于服务商是否提供兼容的第三方订阅格式以及该客户端当前版本对协议的解析支持。

| 客户端名称 | 底层内核定位 | 支持平台覆盖 | 分发与授权特征 | 官方核验入口 | 核心适用场景 |
|---|---|---|---|---|---|
| **Clash Verge Rev** | Mihomo | Windows、macOS、Linux | GitHub 开源免费（DMG） | [GitHub 仓库](https://github.com/clash-verge-rev/clash-verge-rev) | 主流 Clash YAML 规则分流、脚本覆写、Service Mode 稳定接管 TUN |
| **v2rayN** | Xray-core、sing-box | Windows、macOS、Linux | GitHub 开源免费 | [GitHub 仓库](https://github.com/2dust/v2rayN) | 多核心切换、节点清单精细管理、适合习惯传统参数与多核心测试用户 |
| **FlClash** | Mihomo | Windows、Android、macOS、Linux | GitHub 开源免费（原 `chen08209` 迁移至 `concord-net`） | [GitHub 仓库](https://github.com/concord-net/FlClash) | 希望桌面与手机保持相近操作逻辑、偏好现代 Flutter 界面用户 |
| **Clash Nyanpasu** | 多内核支持（桌面配置增强） | Windows、macOS、Linux | GitHub 开源免费 | [GitHub 仓库](https://github.com/LibNyanpasu/clash-nyanpasu) | 注重可视化配置增强、多内核切换与桌面配置迁移的用户 |
| **Hiddify** | Xray-core、sing-box | 五大系统全覆盖 | GitHub 开源免费 | [GitHub 仓库](https://github.com/hiddify/hiddify-app) | 一键导入多种订阅格式、跨五端统一界面、轻量新手部署 |
| **Karing** | sing-box | 五大系统全覆盖 | GitHub 开源免费 | [GitHub 仓库](https://github.com/KaringX/karing) | 多机场订阅合并、Clash 与 sing-box 混合路由规则生态 |
| **Clash Mi** | Mihomo | 五大系统全覆盖 | GitHub 开源免费 | [GitHub 仓库](https://github.com/KaringX/clashmi) | 轻量跨五端原生 Mihomo 体验与标准 Clash YAML 订阅管理 |
| **Surge Mac** | 商业闭源专用核心 | macOS 专用 | 开发者官网独立下载与独立付费授权（非 MAS 分发） | [官网发布说明](https://nssurge.com/support/mac/release-notes/) | 高级抓包调试、HTTP 请求重写、模块编排与专业网络工程环境 |
| **sing-box for macOS** | sing-box | macOS（SFM） | 官方 Apple 平台分发文档指引 | [官方文档页](https://sing-box.sagernet.org/clients/apple/) | 原生 `sing-box` JSON 配置、极简后台运行与 Apple 生态原生衔接 |

> **选型合规提示：** 如果您同时对比多台电脑或团队使用，部分机场对第三方订阅存在套餐限制（例如 [快狸](/brands/kuaili/) 档案记载仅一次性套餐开放第三方订阅，[隐形人](/brands/invisible/) 主打专属客户端）。安装任何 macOS 客户端前，建议先前往目标品牌的评测档案核对订阅导出边界。

---

## 二、硬件架构铁律：Apple Silicon `arm64` vs Intel `x86_64` 与 Rosetta 差异

自 Apple 全面转向自研 M 系列芯片以来，GitHub Release 页面上的 macOS 安装包通常拆分为多个架构后缀。下错版本是新手遇到闪退、发热或 TUN 驱动加载异常的首要诱因。

### 1. 如何一秒确认自己的 Mac 硬件架构

您无需拆机或查阅发票，直接在 macOS「终端（Terminal）」中执行以下原生命令即可得到明确输出：

```bash
# 查看处理器硬件架构标识
uname -m

# 查看更完整的系统版本与内核构建信息
uname -a && sw_vers
```

- 如果终端输出 **`arm64`**：说明您的设备搭载 **Apple Silicon（M1 / M2 / M3 / M4 及后续 Pro / Max / Ultra 系列）** 芯片。下载安装包时，应认准文件名中的 `arm64`、`aarch64` 或 `apple-silicon`（也可选择同时包含双架构的 `universal` 通用包）。
- 如果终端输出 **`x86_64`**：说明您的设备搭载 **Intel 处理器**（多见于 2020 年及更早的老款 MacBook Pro / Mac mini / iMac）。下载时必须选择 `x86_64`、`x64` 或 `amd64` 标识的安装包，切勿下载纯 `arm64` 包，否则系统会直接弹出“您不能在此 Mac 上打开应用程序”的报错。

### 2. 在 M 系列 Mac 上误装 Intel `x86_64` 包会发生什么

苹果为平稳过渡提供了 **Rosetta 2** 二进制指令转译层，因此一台安装了 Rosetta 2 的 M 系列 Mac 往往也能“勉强启动” `x86_64` 版本的代理客户端。但这会带来三类隐患：

1. **核心子进程跨架构性能损耗**：代理客户端并非单纯的网页外壳，后台承载高并发 TLS 加解密、数据包分片与规则正则匹配的 `mihomo`、`xray` 或 `sing-box` 核心同样会被降级至转译执行，在大流量下载或视频并发连接时 CPU 占用和耗电量明显高于原生 `arm64` 核心。
2. **特权 Helper 权限错配**：部分客户端的 TUN 虚拟网卡或系统服务助手在打包时绑定了固定架构二进制，混装 `x86_64` 主程序与 `arm64` 内核（或反之）极易导致启动 TUN 时无声失败。
3. **如何检验当前运行中的客户端是否跑在原生架构上**：打开「活动监视器（Activity Monitor）」，切换到“CPU”标签，查看“种类（Kind）”一栏。如果显示 **Apple**，表示原生运行；如果显示 **Intel**，说明您误装了转译版本，应立即更换为官方 `arm64` 发行包。

```bash
# 使用 file 命令直接检验已安装应用及内置核心的二进制架构
file "/Applications/Clash Verge.app/Contents/MacOS/"*
```

输出中若包含 `arm64`（或 `universal binary with 2 architectures`），即为合规原生构建。

---

## 三、未公证 DMG 安全放行与 `xattr` 检疫属性校验实操

由于个人开源开发者大多不会每年向苹果支付高昂的企业签名与公证费用，从 GitHub Release 下载 `.dmg` 或 `.zip` 后，第一次双击打开时几乎都会遇到 macOS Gatekeeper 拦截，常见弹窗文案包括：

- **“无法打开 Clash Verge，因为 Apple 无法检查其是否包含恶意软件。”**
- **“Clash Nyanpasu 已损坏，无法打开。您应该将它移到废纸篓。”**（注意：该报错在开启特定严格校验或未签名二进制下极其常见，并不一定代表下载文件真的损坏，而往往是被系统隔离属性拦截）

### 1. 安全底线：放行前必须先做 SHA256 哈希核验

**绝不要绕过校验直接对来源不明的第三方网盘安装包执行放行命令！** 正确顺序是：

1. 仅从上文表格列出的**官方 GitHub Release 页面**或开发者官网下载安装包。
2. 在同一 Release 页面查找开发者附带的 `SHA256SUMS.txt`、`.sha256` 文件或页面正文中的校验摘要。
3. 在终端进入下载目录计算本地文件的真实哈希值并比对：

```bash
# 进入下载目录
cd ~/Downloads

# 计算已下载 DMG 安装包的 SHA256 值
shasum -a 256 Clash.Verge_*.dmg
```

只有当本地算出的 64 位十六进制字符串与官方发布页完全一致时，才可继续执行下一步的 Gatekeeper 放行。

### 2. 路径 A：通过图形界面「隐私与安全性」放行（推荐新手）

1. 将 `.dmg` 中的 `.app` 拖入「应用程序（Applications）」文件夹后，先尝试正常双击打开一次。
2. 当系统弹出“无法验证开发者”警告时，点击“**完成**”或“**取消**”（千万不要点“移到废纸篓”）。
3. 打开 **「系统设置 → 隐私与安全性」**，向下滚动至“安全性”板块。
4. 您会看到一行提示：“已阻止使用‘某软件’，因为来自身份不明的开发者。”点击右侧的 **“仍要打开”**，输入 Mac 开机密码或验证 Touch ID 即可完成放行。

### 3. 路径 B：查看与清除 `com.apple.quarantine` 检疫属性（推荐进阶用户）

当系统弹窗提示“已损坏，无法打开”导致图形界面不显示“仍要打开”按钮时，背后元凶通常是浏览器下载文件时写入的 macOS 扩展属性 `com.apple.quarantine`。您可以通过 `xattr` 命令精准查看并仅清除该特定软件的检疫标签：

```bash
# 第一步：查看目标应用是否带有 com.apple.quarantine 检疫属性
xattr -l "/Applications/FlClash.app"

# 第二步：确认安装包来自官方仓库且 SHA256 核验无误后，移除该应用的检疫属性
sudo xattr -r -d com.apple.quarantine "/Applications/FlClash.app"
```

> **安全边界提示：** 本操作仅针对单款经过 SHA256 核验的已知开源应用移除隔离标记。**极度不建议**网上某些教程鼓吹的全局关闭系统保护命令（如 `sudo spctl --master-disable`），全局降级 Gatekeeper 会让整台 Mac 在面对其他未知下载软件时失去第一道安全防线。

---

## 四、商业授权 vs 开源工具深度边界：以 Surge Mac 为核心剖析

许多用户在 macOS 上选型时经常把 **Surge Mac** 与 **Clash Verge Rev / FlClash / Clash Mi** 混为一谈，甚至产生“既然花钱买了手机端小火箭或 Surge 5，Mac 上应该也能直接登录下载”的误解。

### 1. Surge Mac 的三个核心边界

根据 Surge 官方发布文档与购买说明，使用前必须厘清以下事实：

1. **分发渠道边界**：Surge Mac **不在 Mac App Store 上架**，必须通过开发者官方网站（如 `nssurge.com` 发布说明与下载入口）获取独立的 `.dmg` 或 `.zip` 安装包。Mac App Store 中出现的任何同名或近似图标应用均非官方正版 Surge Mac。
2. **跨平台授权独立边界**：**Surge 5（iOS/iPadOS）与 Surge Mac 属于完全独立的两套商业授权体系**。在手机端购买了 Pro 功能内购，并不会自动解锁 Mac 端许可证；Mac 端通常按授权设备数量（如 1 台、3 台或更多 Mac 设备）独立计费。
3. **功能定位差异**：开源 Mihomo/sing-box 客户端侧重稳定执行机场下发的分流规则、延迟测试与基本本地端口暴露；而 Surge Mac 的不可替代性主要体现在企业级与开发者级别的**深层网络调试能力**——包括实时 HTTP/HTTPS 中间人解密抓包（MITM）、Scripting 脚本重写请求头/响应体、网关模式（Mac 充当局域网内其他主机或手机的旁路由网关）、以及复杂的策略组回退测试。

### 2. 普通用户与开发者该如何抉择？

- **日常查阅资料、AI 工具访问与常规开发**：`Clash Verge Rev`、`FlClash`、`Clash Mi` 或 `sing-box for macOS` 已完全满足日常高并发需求，且社区规则生态丰富、零软件授权成本。
- **需要同时管理 Xray-core 与 sing-box 原始节点清单**：`v2rayN`（macOS 版）与 `Karing`、`Hiddify` 在协议兼容与多核心切换方面操作直觉。
- **需要长期进行移动端抓包调试、API Mock、公司内网与多网络环境自动切换**：且预算充足、认可独立桌面工程工具价值时，才考虑按官方单设备/多设备授权体系选购 `Surge Mac`。

---

## 五、系统代理 vs TUN 增强模式 vs 终端环境变量实战配置

很多开发者在 Mac 上初次配置好代理客户端后，会陷入同一个疑惑：**“为什么 Safari 和 Chrome 已经可以正常访问境外技术文档，但终端里的 `git clone`、`brew install`、`npm`、`pip` 或 `curl` 却依然卡死或超时？”**

原因在于 macOS 网络栈对两类代理机制的读取逻辑完全不同：

1. **系统代理（System Proxy）**：客户端通过系统 API 向当前网络服务写入 HTTP（如 `127.0.0.1:7890` 或 `7897`）和 SOCKS5 监听端口。浏览器和少数遵循系统设置的 Electron 应用会自动读取；但 Unix/POSIX 命令行工具（`curl`、`git`、`ssh`、`brew`、`docker`、`go`、`python`）处于底层 Shell 环境，**默认不读取 macOS 系统网络面板中的代理设置**。
2. **增强模式（TUN 虚拟网卡）**：客户端申请特权后，在系统内核层新建一张虚拟网卡（常见接口名为 `utun3` / `utun4` 等），并修改全局路由表，把所有符合规则的 TCP/UDP 流量直接“吸”进虚拟网卡再交给代理核心分流。开启 TUN 后，绝大多数命令行工具无需配置环境变量即可直接被规则接管。

### 1. 方案 A：仅开启系统代理时，为 Terminal / Zsh 配置快捷环境变量

如果您不希望长期运行高权限 TUN 服务（例如公司电脑或需要兼容特定企业 VPN 客户端），最稳妥且可逆的方法是在 `~/.zshrc` 中编写一对开关函数，**按需临时开启或关闭终端代理**（切勿写死永久生效，否则一旦关闭客户端，所有终端命令都会报错 `Connection refused`）：

```bash
# 编辑 ~/.zshrc，添加以下代理快捷切换函数（请将端口替换为客户端实际监听的混合端口，如 7890 或 7897）
proxy_on() {
  local port="${1:-7897}"
  export http_proxy="http://127.0.0.1:${port}"
  export https_proxy="http://127.0.0.1:${port}"
  export all_proxy="socks5://127.0.0.1:${port}"
  export HTTP_PROXY="$http_proxy"
  export HTTPS_PROXY="$https_proxy"
  export ALL_PROXY="$all_proxy"
  echo "终端代理已开启，当前端口: ${port}"
}

proxy_off() {
  unset http_proxy https_proxy all_proxy HTTP_PROXY HTTPS_PROXY ALL_PROXY
  echo "终端代理环境变量已清除"
}
```

保存后执行 `source ~/.zshrc` 生效。当需要在终端使用 Homebrew 更新软件包或拉取 GitHub 仓库时，运行：

```bash
# 查看当前客户端“混合端口（Mixed Port）”后临时开启终端代理
proxy_on 7897

# 验证 curl 是否已通过代理端口连接
curl -I https://www.google.com

# 用完后随时关闭恢复直连
proxy_off
```

### 2. Git 与 SSH 的独立代理注意事项

- **HTTPS 协议的 Git 仓库**：会直接继承上述 `https_proxy` 环境变量。若只想针对 GitHub 单独指定代理而不影响内网 GitLab，可以使用局部配置：

```bash
# 仅针对 github.com 域名生效（可逆，随时可用 --unset 删除）
git config --global http.https://github.com.proxy http://127.0.0.1:7897
```

- **SSH 协议（`git@github.com:...`）**：SSH 流量不走 `http_proxy`，通常需要开启客户端的 TUN 模式，或在 `~/.ssh/config` 中通过 `nc`（macOS 自带 netcat）经 SOCKS5/HTTP 代理转发端口。
- **Homebrew（`brew`）提示**：Homebrew 在执行时会自动清理部分非标准环境变量，但会保留标准大写的 `ALL_PROXY` / `HTTPS_PROXY` / `HTTP_PROXY`（我们在上方函数里已同时导出大小写版本，确保兼容）。

---

## 六、macOS 网络诊断核心命令：`scutil --proxy`、`networksetup` 与残留清理

当遭遇“客户端已关闭但网页打不开”、“刚连上 Wi-Fi 代理却没接管”或“疑难冲突排查”时，不要盲目重启电脑，使用 macOS 自带的两大原生诊断工具即可秒级看透底层状态。

### 1. 使用 `scutil --proxy` 一键透视当前系统实时代理状态

```bash
scutil --proxy
```

在终端输出结果中，重点核查以下字段（示例为健康开启 HTTP/HTTPS 与 SOCKS 代理的状态）：

- `HTTPEnable : 1` 与 `HTTPPort : 7897`（代表 HTTP 代理已开启，端口指向本地 7897）
- `HTTPSEnable : 1` 与 `HTTPSPort : 7897`
- `SOCKSEnable : 1` 与 `SOCKSPort : 7897`
- `ExceptionsList`：列出被跳过代理的本地保留网段（如 `127.0.0.1`、`localhost`、`192.168.0.0/16`、`10.0.0.0/8` 等），确保局域网 NAS 或路由器后台不被错误转发到境外节点。

如果客户端已经退出，但 `scutil --proxy` 依然显示 `HTTPEnable : 1`，就说明出现了“系统代理残留”，导致电脑把所有网页请求发往一个已经死掉的本地端口。

### 2. 使用 `networksetup` 精确查看与重置指定网卡代理

首先列出当前 macOS 所有网络服务名称（不同 Mac 可能是 `Wi-Fi`、`USB 10/100/1000 LAN` 或 `Thunderbolt Bridge`）：

```bash
# 列出所有网络接口名称
networksetup -listallnetworkservices

# 查询 Wi-Fi 接口当前的 Web 与安全 Web 代理详情
networksetup -getwebproxy "Wi-Fi"
networksetup -getsecurewebproxy "Wi-Fi"
networksetup -getsocksfirewallproxy "Wi-Fi"
```

一旦确认发生残留锁死，执行以下可逆命令即可瞬间清除并恢复浏览器直连：

```bash
# 强制关闭 Wi-Fi 的 HTTP / HTTPS / SOCKS 与自动 PAC 代理
networksetup -setwebproxystate "Wi-Fi" off
networksetup -setsecurewebproxystate "Wi-Fi" off
networksetup -setsocksfirewallproxystate "Wi-Fi" off
networksetup -setautoproxystate "Wi-Fi" off
```

如果您使用的是有线网卡，只需将 `"Wi-Fi"` 替换为上一步查到的对应服务名称即可。更多跨平台故障排查流程，可继续参阅 [网络故障诊断手册](/diagnostics/)。

### 3. macOS 端口占用与 TUN 虚拟网卡状态检查

当开启客户端提示“端口已被占用”或 TUN 启动无响应时，执行以下两条只读检查命令定位真凶：

```bash
# 检查 7890 / 7897 等常用代理端口当前被哪个进程占用
lsof -i :7897 -n -P

# 查看当前是否存在由代理客户端创建的 utun 虚拟网卡及分配 IP
ifconfig | grep -A 3 "utun"
```

如果发现同时有两个不同客户端（例如同时挂着 `Clash Verge Rev` 和 `v2rayN` 或某个公司 VPN）各自创建了 `utun` 设备并抢占默认路由，请立即关闭其中一个，避免本地路由表产生死循环。

---

## 七、macOS 客户端订阅与安全操作核查清单

在正式投入日常办公或开发环境前，请花 1 分钟对照完成以下 6 项核查：

1. **来源验证**：安装包是否来自 `data/clients.json` 所登记的官方 GitHub Release 或 Surge 官网？是否已核对 `SHA256` 摘要？
2. **架构匹配**：M 系列芯片是否在「活动监视器」中显示为 **Apple** 原生种类，而非 **Intel** 转译？
3. **检疫处理**：未公证 DMG 是否仅针对单个可信应用通过系统设置放行或清除 `com.apple.quarantine`，未关闭全局系统保护？
4. **订阅边界**：您使用的机场是否允许导出该客户端对应的配置格式？例如若机场仅支持通用 URI 节点而不下发 Clash YAML，应优先选用 `v2rayN`、`Hiddify` 或 `Karing`；若标准下发 Clash YAML，则可选 `Clash Verge Rev`、`FlClash`、`Clash Mi` 或 `Clash Nyanpasu`。
5. **授权独立**：若选购 `Surge Mac`，是否已明确区分其与手机端 `Surge 5` 各自独立购买、独立下载？
6. **端口与冲突**：是否已卸载旧版已停更的代理工具（如早年老版 ClashX），确保只有一个客户端接管系统代理或 TUN 模式？

如需了解不同传输协议（VLESS/Trojan/Hysteria 2）与线路类型对 Mac 端延迟的影响，可进一步阅读 [网络线路与协议百科](/network/)。

---

## 常见问题解答（AEO / FAQ）

### MacBook M1/M2/M3/M4 芯片下载 DMG 时应该选哪个版本？

搭载 Apple Silicon（M 系列）芯片的 Mac 应优先选择标有 arm64 或 aarch64 的原生安装包（或 Universal 通用包）；若误装 x86_64 版本虽然可能通过 Rosetta 运行，但网络性能与内存占用通常不如原生包。

### 为什么在 macOS 上打开 GitHub 下载的开源代理客户端会提示“已损坏”或“无法验证开发者”？

多数开源个人维护项目未购买 Apple 开发者年度付费签名或未提交 Apple 公证（Notarization），下载后浏览器会为文件附加 com.apple.quarantine 检疫属性。核对官方仓库发布的 SHA256 哈希无误后，可通过系统设置「隐私与安全性」放行，或在终端执行 xattr 命令移除该包的检疫标记。

### 已经在 iPhone 上购买了 Surge 5（iOS），在 Mac 上能免费使用 Surge Mac 吗？

不能。Surge Mac 与 Surge 5（iOS）属于完全独立的软件产品与授权体系，且 Surge Mac 不通过 Mac App Store 分发，需要前往开发者官网核对桌面端独立授权条件与安装包入口。

### 开启了 Clash Verge Rev 的“系统代理”，为什么终端 curl、git 或 brew 依然直连甚至超时？

macOS 的系统代理设置主要写入系统网络配置（供 Safari、Chrome 等遵循系统代理的图形浏览器读取），而多数终端命令行工具默认忽略系统代理。解决方式是在客户端开启增强模式（TUN 虚拟网卡），或在 shell 配置文件中显式导出 http_proxy、https_proxy 与 all_proxy 环境变量。

### 如何通过命令行快速确认 macOS 当前的系统代理端口与 PAC 配置是否生效？

可以在终端执行 scutil --proxy 查看系统当前全局 HTTP/HTTPS/SOCKS 代理状态及端口，或配合 networksetup -getwebproxy 与 networksetup -getsecurewebproxy 检查指定网络接口（如 Wi-Fi）的代理绑定情况。

### macOS 上开启 TUN 虚拟网卡模式时为什么经常提示需要输入开机密码或安装 Helper？

创建虚拟网卡（utun 设备）并接管系统级 IP 路由表属于高权限网络操作，普通用户进程无法直接修改底层路由。因此 Clash Verge Rev、Clash Nyanpasu 等客户端需要通过 macOS 特权辅助服务（Service Mode / Helper）完成一次授权后，才可稳定接管终端与全系统流量。

### FlClash 与 Clash Mi、Clash Verge Rev 在 macOS 上同为 Mihomo 内核，主要区别是什么？

三者底层虽均围绕 Mihomo 规则引擎运转，但 UI 框架与跨平台侧重点不同：Clash Verge Rev 基于 Tauri 架构，桌面端覆写脚本与服务模式成熟；FlClash 基于 Flutter 构建，界面风格在桌面与安卓端高度统一；Clash Mi 同属轻量跨五端路线，适合追求简洁订阅管理的用户。

### v2rayN 之前不是只有 Windows 版吗，现在 macOS 版怎么选内核与安装包？

现代版本的 v2rayN 已扩展支持 Windows、macOS 与 Linux 三大桌面平台，底层支持在 Xray-core 与 sing-box 等多核心间按节点需求切换。在 macOS 上下载时同样需要核对 arm64（M 系列）与 x64（Intel）对应发行资产，避免错装架构。

### 机场提供了通用订阅链接，在 macOS 客户端都能直接导入使用吗？

不能保证。需要同时核对两点：其一，机场所购套餐是否开放第三方通用订阅导出权限（例如部分品牌仅特定套餐开放或仅支持自研客户端）；其二，订阅格式（Clash YAML、sing-box JSON 或通用 Base64）与所用客户端当前版本的解析能力是否匹配。

### 卸载 macOS 代理客户端后，为什么浏览器依然提示无法连接互联网或代理拒绝连接？

这通常是客户端在异常退出或直接拖入废纸篓卸载前，未能自动清理 macOS 系统网络设置中的 HTTP/HTTPS 代理开关所致。此时打开「系统设置 → 网络 → Wi-Fi → 详细信息 → 代理」手动关闭残留开关，或使用 networksetup 命令清除代理即可恢复。
