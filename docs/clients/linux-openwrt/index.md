---
title: Linux 与 OpenWrt 软路由指南：OpenClash、PassWall2 与 Nikki
seoTitle: Linux 与 OpenWrt 软路由代理指南：OpenClash、PassWall2、Nikki 与 firewall4 实操
h1: Linux 与 OpenWrt 软路由客户端指南：桌面/服务端代理架构、防火墙选型与防变砖回滚
description: 对比 Linux 桌面/服务端代理与 OpenWrt 四大软路由方案（OpenClash、PassWall2、Nikki、HomeProxy），详解 firewall4/nftables 与防断网回滚步骤。
shortTitle: Linux & OpenWrt
categoryLabel: F-Guide · Linux & OpenWrt
sourceStatus: user_supplied
sourceLabel: 客户端知识库 V2.0
schemaType: TechArticle
publishedAt: "2026-12-10"
updatedAt: "2026-12-10"
faqs:
  - q: OpenWrt 软路由选择 OpenClash、PassWall2 还是 Nikki 时，最先需要检查什么？
    a: 安装任何软路由插件前，必须先核对您的路由器固件版本（OpenWrt 22.03+ 已转向 firewall4/nftables 而非旧 iptables）、CPU 架构、剩余 Flash 存储空间以及内核依赖包是否匹配，并提前导出配置备份以防固件失联。
  - q: 可以在同一台 OpenWrt 路由器上同时安装并开启 OpenClash 和 PassWall2 吗？
    a: 绝对不建议同时开启两个及以上透明代理插件。它们都会向 nftables 或 iptables 注入劫持规则并争抢本地 53 端口 DNS 转发权限，同时启用极易导致全屋局域网瞬间断网、路由表死循环甚至管理后台无法打开。
  - q: 为什么新版 OpenWrt 23.05 或 24.10 安装老教程里的插件 ipk 时，提示找不到 iptables 或 kmod-ipt-tproxy？
    a: OpenWrt 自 22.03 起已全面弃用传统的 iptables（fw3），全面转向基于 Linux 内核 nftables 的 firewall4（fw4）防火墙架构。若强行在纯 fw4 固件上安装未适配 nftables 的老旧插件包，不仅会导致依赖报错，还可能破坏系统防火墙完整性；此时应改选原生适配 fw4 的 Nikki、HomeProxy 或新版 OpenClash/PassWall2。
  - q: HomeProxy 能在所有官方原版 OpenWrt 硬路由上直接 opkg install 安装吗？
    a: 不能保证。根据 HomeProxy 官方仓库说明，该项目主要面向 ImmortalWrt 环境并明确针对 ARM64 与 AMD64 等架构优化，涉及特定系统组件与防火墙集成；在非 ImmortalWrt 或小内存低端硬路由上切勿盲目照搬安装命令。
  - q: OpenWrt 24.10 之后官方快照与部分分支为什么提示找不到 opkg 命令了？
    a: OpenWrt 社区正逐步从传统的 opkg 包管理器迁移至更现代、性能更高的 apk（Alpine Package Keeper）包管理体系（在部分 Snapshot 与新分支中已落地）。安装软件前需先确认当前固件搭载的是 opkg 还是 apk，切勿把适用于 opkg 的 ipk 安装指令直接套用在 apk 环境。
  - q: 路由器只有 16MB 甚至 8MB Flash 闪存，能顺畅运行 OpenClash 吗？
    a: 非常困难且极易“撑爆空间导致配置无法保存或变砖”。OpenClash 及其依赖（ruby/bash/curl/dnsmasq-full 等）加上 Mihomo 内核二进制和 GeoIP/GeoSite 规则库，动辄占用 20MB–40MB 以上空间；小闪存硬路由（如 16MB Flash）通常更适合先做极简精简或改用轻量级终端直装客户端，而软路由主力建议至少具备 128MB 以上可用存储与 512MB 以上内存。
  - q: Nikki 明确要求什么固件环境，为什么在 OpenWrt 23.05 上不能承诺直接使用最新版？
    a: 根据 Nikki（luci-app-nikki）项目官方 README 明确前置条件，当前版本要求 OpenWrt 24.10 及以上版本、Linux 内核不低于 5.13，且基于 firewall4 架构运行；旧版 OpenWrt 23.05 及更早内核缺少相应内核模块与固件生态支持，不能按最新版直接承诺兼容。
  - q: 没有图形桌面环境的 Ubuntu/Debian 服务器或 NAS，怎么部署带网页管理界面的代理网关？
    a: 推荐使用 v2rayA。它采用后端核心与 Web UI 分离的架构，可通过 systemd 服务（systemctl enable --now v2raya）在后台长期守护运行，管理员只需在同局域网电脑浏览器打开 2017 端口的网页控制台即可导入订阅、管理节点并开启透明代理。
  - q: Linux 桌面端开启代理后，为什么 sudo apt update 或 Docker 拉取镜像依然走直连？
    a: sudo 会出于安全策略默认重置大部分普通用户的 http_proxy/https_proxy 环境变量，而 Docker Daemon（dockerd）作为独立系统守护进程运行在 root 上下文，既不读取桌面系统代理也不会继承终端 Shell 变量。需要分别配置 /etc/apt/apt.conf.d/ 代理文件或 Docker systemd drop-in 环境变量，或者直接启用客户端 TUN 虚拟网卡接管系统路由。
  - q: 安装或升级 OpenWrt 插件操作失误导致路由器彻底断网进不去 LuCI 后台，怎么救砖回滚？
    a: 提前预防胜于救砖：操作前务必在「系统 → 备份/升级」下载完整备份包，或使用命令导出 /etc/config/ 关键文件。若已断网但网口物理连通，可尝试给电脑手动配置路由器同网段静态 IP 通过 SSH（ssh root@192.168.1.1）连入，先停止并禁用报错插件服务、重启 firewall 与 dnsmasq；若核心系统损坏无法 SSH，则可利用路由器硬件 Reset 按键进入 Failsafe 安全模式挂载覆盖层执行 firstboot 恢复出厂或还原备份。
---

# Linux 与 OpenWrt 软路由客户端指南：桌面/服务端代理架构、防火墙选型与防变砖回滚

> **核心结论（Answer-First）：** Linux 与路由器生态绝不能用“一键下载安装”的桌面思维去操作。在 **Linux 主机端**，需区分“桌面 GUI（Clash Verge Rev / FlClash / v2rayN / sing-box Desktop）”与“无头服务器/NAS Web 网关（v2rayA + `systemd` 守护）”；在 **OpenWrt / ImmortalWrt 软路由端**，面对 **OpenClash**、**PassWall2**、**Nikki** 与 **HomeProxy** 四大方案，动工前必须先用命令行核查 **固件分支、`firewall4 / nftables` 架构、CPU 架构、剩余 Flash/RAM 空间** 并完成 **配置备份**，严禁多个透明代理插件混装争抢防火墙与 53 端口。

---

## 一、Linux 桌面端与无桌面服务器（v2rayA）客户端矩阵

参考 [全平台 28 份代理客户端档案](/clients/)，Linux 生态可明确划分为 **三大运行形态**，切忌把命令行核心程序（如裸 `sing-box` 二进制）与带图形界面的桌面客户端混为一谈：

| 客户端名称 | 形态与底层内核 | 发行包与官方入口 | 典型部署场景与技术重点 |
|---|---|---|---|
| **v2rayA** | Web 控制台型代理网关（支持 Xray/v2fly 等） | DEB / RPM / 二进制 / Docker；[GitHub 仓库](https://github.com/v2rayA/v2rayA) | **无桌面 Linux 服务器、树莓派、家庭 NAS 首选**：通过 2017 端口浏览器管理，支持透明代理 |
| **sing-box for Desktop** | 官方跨平台图形客户端（`sing-box`） | SFL 官方桌面发行；[官方客户端目录](https://sing-box.sagernet.org/clients/) | 需明确区分官方图形客户端（Desktop）与纯命令行核心程序（CLI），两者配置及命令不可混用 |
| **Clash Verge Rev** | 桌面 GUI（`Mihomo`） | `.deb` / `.rpm` / `.AppImage`；[GitHub 仓库](https://github.com/clash-verge-rev/clash-verge-rev) | Ubuntu/Debian/Fedora 桌面主力，支持系统代理与特权 TUN 服务模式 |
| **v2rayN** | 桌面 GUI（`Xray-core` / `sing-box` 多核心） | Linux 桌面发行版；[GitHub 仓库](https://github.com/2dust/v2rayN) | 习惯传统节点管理界面、需要在多核心间切换测试的桌面用户 |
| **FlClash** | 桌面 GUI（`Mihomo` / Flutter） | Linux 桌面安装包；[GitHub 仓库](https://github.com/concord-net/FlClash) | 追求桌面与移动端跨平台统一界面（原 `chen08209` 仓库已跳转 `concord-net`） |
| **Clash Nyanpasu** | 桌面 GUI（多内核增强） | `.deb` / `.rpm` / `.AppImage`；[GitHub 仓库](https://github.com/LibNyanpasu/clash-nyanpasu) | 偏向可视化桌面规则增强与多内核兼容切换 |
| **Clash Party** | 桌面 GUI（`Mihomo`） | 按发行版核对资产；[GitHub 仓库](https://github.com/mihomo-party-org/clash-party) | 由原 Mihomo Party 更名而来，Linux 端注意随发行说明核对具体包格式 |
| **Hiddify / Karing / Clash Mi** | 跨五端统一桌面客户端 | 覆盖 Linux、Windows 等五端；[Hiddify](https://github.com/hiddify/hiddify-app) / [Karing](https://github.com/KaringX/karing) / [Clash Mi](https://github.com/KaringX/clashmi) | 希望五端操作逻辑零差异、快速导入多格式订阅的桌面环境 |

---

## 二、Linux 实战：`v2rayA` 守护进程与终端 / `apt` / `docker` 环境变量注入

在 Linux 工作站或无头服务器（Headless Server）上部署代理时，最常见的问题集中在守护进程保活、权限隔离与环境变量不继承三处。

### 1. 无桌面服务端使用 `v2rayA` 的 `systemd` 标准运维

安装官方 `.deb` 或 `.rpm` 软件包后，应将其注册为 `systemd` 系统服务实现开机自启与崩溃自动拉起：

```bash
# 启动 v2rayA 并设为开机自启
sudo systemctl enable --now v2raya.service

# 实时查看服务运行状态与最近日志（排错首选只读命令）
sudo systemctl status v2raya.service --no-pager
sudo journalctl -u v2raya.service -n 50 --no-pager
```

- **默认控制台端口**：服务启动后，在同机或局域网浏览器访问 `http://服务器IP:2017`。
- **安全边界提醒**：若服务器暴露在公网或不可信局域网中，**切勿将 `2017` 管理端口直接开放给公网 `0.0.0.0` 且不设强密码**，建议仅监听内网地址或通过 SSH 端口转发（`ssh -L 2017:127.0.0.1:2017 user@server`）在本地安全管理。
- **透明代理冲突排查**：当在 `v2rayA` Web 设置中开启透明代理时，请先确认主机上没有同时运行 Clash TUN、Docker 复杂防火墙规则冲突或残留的 `iptables` 规则；如果服务器仅自身联网使用，建议在 `v2rayA` 中选择“与规则端口所限模式”或按需开启。

### 2. Linux 桌面端与服务器环境变量注入边界（Shell vs `sudo` vs `apt` vs `Docker`）

在 Ubuntu / Debian / Arch / Fedora 终端中配置代理，必须明白 Linux 权限层级隔离：

1. **当前用户 Shell 环境变量**（写入 `~/.bashrc` 或 `~/.zshrc`，按需开关，勿写死以免客户端关闭后报错）：

```bash
proxy_on() {
  local port="${1:-7897}"
  export http_proxy="http://127.0.0.1:${port}"
  export https_proxy="http://127.0.0.1:${port}"
  export all_proxy="socks5://127.0.0.1:${port}"
  export HTTP_PROXY="$http_proxy"
  export HTTPS_PROXY="$https_proxy"
  export ALL_PROXY="$all_proxy"
  export no_proxy="localhost,127.0.0.1,::1,192.168.0.0/16,10.0.0.0/8"
}
proxy_off() {
  unset http_proxy https_proxy all_proxy HTTP_PROXY HTTPS_PROXY ALL_PROXY
}
```

2. **为什么 `sudo apt update` 不走终端代理？** 因为 `sudo` 出于安全机制默认剥离普通用户的环境变量（除非临时加 `sudo -E`）。更规范的做法是在独立文件按需配置，不用时可随时删除：

```bash
# 查看或临时配置 apt 独立代理文件（不使用时删除或注释该文件即可恢复直连）
# /etc/apt/apt.conf.d/99proxy.conf
# Acquire::http::Proxy "http://127.0.0.1:7897/";
# Acquire::https::Proxy "http://127.0.0.1:7897/";
```

3. **为什么 Docker Pull 忽略终端环境变量？** 因为 `docker build` 与 `docker pull` 的实际网络请求是由后台 root 守护进程 `dockerd` 发起的。若需为拉取官方镜像加速，必须通过 `systemd` drop-in 配置注入 `docker.service`：

```bash
# 创建目录并配置 dockerd 代理（操作完全可逆，删除该文件并 reload 即可取消）
sudo mkdir -p /etc/systemd/system/docker.service.d
cat <<'EOF' | sudo tee /etc/systemd/system/docker.service.d/http-proxy.conf
[Service]
Environment="HTTP_PROXY=http://127.0.0.1:7897"
Environment="HTTPS_PROXY=http://127.0.0.1:7897"
Environment="NO_PROXY=localhost,127.0.0.1,192.168.0.0/16,10.0.0.0/8"
EOF

sudo systemctl daemon-reload
sudo systemctl restart docker
```

4. **客户端开启 TUN 虚拟网卡提示缺少权限或无法绑定 53 端口**：在非 root 桌面用户下，可使用 `systemctl status` 检查配套特权助手服务是否激活，或使用 `ss -tulnp | grep :53` 核对本地 `systemd-resolved` 是否占用了 53 端口导致 DNS 劫持冲突。

---

## 三、OpenWrt / ImmortalWrt 软路由四大方案架构对比

把代理直接部署到路由器网关层，能让家里的电视盒子、游戏机、智能家居或苹果设备免去逐台安装客户端的麻烦。但软路由也是最容易“一招失误全屋断网”的场景。当前 OpenWrt 与 ImmortalWrt 生态主要由以下 **4 大 LuCI 方案**主导：

| 方案名称 | 底层内核生态 | 目标固件与架构前置条件 | 官方核验入口 | 核心架构特点与取舍建议 |
|---|---|---|---|---|
| **OpenClash** | `Mihomo`（Clash Meta） | 兼容新旧多版本 OpenWrt，但**依赖包多、对 Flash/RAM 要求最高** | [GitHub 仓库](https://github.com/vernesong/OpenClash) | **生态最全、上手资料最多**：直接兼容机场标准 Clash YAML 订阅与复杂覆写，缺点是体积臃肿，低配硬路由慎用 |
| **PassWall2** | `Xray-core`、`sing-box` 多核心 | 需核对 `ipk` 包 CPU 架构与 LuCI/防火墙依赖库版本匹配 | [GitHub 仓库](https://github.com/Openwrt-Passwall/openwrt-passwall2) | **分流直观、多核心兼容强**：独立于旧版 PassWall，界面逻辑清晰，适合传统节点 URI 订阅及精细分流控制 |
| **Nikki** | `Mihomo` 原生透明代理 | **官方 README 明确要求：OpenWrt >= 24.10、Linux 内核 >= 5.13、基于 `firewall4`** | [GitHub 仓库](https://github.com/nikkinikki-org/OpenWrt-nikki) | **现代轻量原生替代**：抛弃老旧历史包袱，专为现代 `nftables`（fw4）设计，代码精简、配置直白，但**不可直接承诺兼容 23.05 及更早旧固件** |
| **HomeProxy** | `sing-box` 原生路由代理 | **项目说明定位 ImmortalWrt，明确聚焦 ARM64 / AMD64 架构** | [GitHub 仓库](https://github.com/immortalwrt/homeproxy) | **高度契合 ImmortalWrt 与 `sing-box` 新栈**：底层完全使用现代 `sing-box` 路由与 `nftables` 协同，切忌描述为适配全部普通 OpenWrt 硬路由 |

### 选型黄金法则：严禁“一机多插件并存运行”

不少新手喜欢把 OpenClash、PassWall2 甚至 Nikki 一股脑全装进软路由里“对比测速”，甚至同时勾选开启。这是软路由断网的首号杀手：
- 不同插件都会向系统注入各自独立的 `nftables` / `iptables` PREROUTING/OUTPUT 流量劫持链，同时抢占 `dnsmasq` 上游或本地 53 / 5353 DNS 监听端口；
- 即便只装不用，部分插件预装的 `dnsmasq-full` 或防火墙启动脚本残留也会互相干扰；
- **规范做法**：一台路由只精专安装并启用 **1 款**适合您当前固件分支与订阅格式的方案；若要换方案，先彻底停止并卸载前一个插件、核对 `/etc/config/dhcp` 干净后再行安装。

---

## 四、软路由安装前必查清单：`firewall4`、`opkg` vs `apk` 与硬件空间检测

在通过 SSH 连入 OpenWrt / ImmortalWrt 路由器准备上传安装包之前，**请先完整执行以下这组只读诊断命令**，看清机器的真实家底后再动手：

```bash
# 1. 查看系统固件发行版、版本代号与核心架构（确认是否 ImmortalWrt、24.10/23.05 等）
cat /etc/openwrt_release

# 2. 查看 Linux 内核版本与 CPU 架构（如 x86_64、aarch64）
uname -a && uname -m

# 3. 检查路由器剩余 Flash 存储空间（重点看 /overlay 可用大小）
df -h

# 4. 检查路由器物理内存（RAM）与 Swap 剩余情况（单位 MB）
free -m

# 5. 检查当前防火墙架构是 firewall4（nftables）还是旧 firewall3（iptables）
which fw4 nft fw3 iptables

# 6. 检查包管理器是传统 opkg 还是新版 apk
which opkg apk
```

### 1. 看懂检查结果的关键决策门槛

- **`df -h` 中 `/overlay` 剩余空间**：
  - 若可用空间 **小于 30MB**（常见于 16MB/32MB Flash 的老旧家用硬路由），**请直接放弃安装全套 OpenClash + 大型 GeoIP 库**！强行安装一旦把 `/overlay` 写满为 `100%`（0 KB 可用），Linux 的 JFFS2/OverlayFS 会转为只读状态，任何配置更改都会丢失甚至重启失联。
  - 若是 x86_64 软路由或具备数百 MB 乃至数 GB `/overlay` 空间的 ARM64 设备（如 R2S/R4S/R5S 等），可从容部署任意一款主流插件。
- **`free -m` 物理内存要求**：
  - Mihomo / sing-box 内核加载常规分流规则与并发连接表后，常驻内存占用一般在 40MB–150MB 左右（开大型规则库更高）。建议设备总内存至少 **256MB（轻度）到 512MB 及以上（稳妥）**；仅有 64MB/128MB 内存的古董路由极易在浏览器并发加载时触发内核 OOM 崩溃。
- **防火墙分水岭：`firewall4` (`nftables`) vs 旧 `iptables`**：
  - **OpenWrt 22.03 及以后版本（23.05 / 24.10）**：系统默认内置 **`firewall4`（`fw4`）** 与 **`nftables`（`nft`）**，不再自带旧 `iptables` 内核模块。在此环境下，请优先挑选原生支持 `nftables` 的方案（如 **Nikki** 要求 >=24.10 + 内核 >=5.13 + fw4，或 **HomeProxy** / 新版 **OpenClash** / **PassWall2**）。
  - **老旧 OpenWrt 21.02 及更早固件**：仍使用 `firewall3` + `iptables`，**无法运行纯 fw4 插件（如 Nikki）**。
- **包管理器演进：`opkg` vs `apk`**：
  - 传统发行版（OpenWrt 23.05 / 24.10 稳定版主流）仍使用 **`opkg install xxx.ipk`**；
  - 新一代 OpenWrt 快照（Snapshot）与未来大版本分支已逐步切换为 **`apk` 包管理器**（使用 `.apk` 扩展名包而非 `.ipk`）。如果 `which apk` 有输出而 `opkg` 不存在，切勿将论坛老教程的 `.ipk` 包强行解包覆盖系统目录，必须下载官方针对 `apk` 格式构建的发行包。

---

## 五、防断网配置备份与软路由救砖回滚全流程

在软路由上改错一个 DNS 转发端口或一条 `nftables` 规则，全屋网络会立刻瘫痪。老手之所以不慌，是因为每次操作前都留好了三条可逆退路。

### 1. 动手前的“三步可逆备份动作”（耗时不到 30 秒）

在安装插件、更新内核或修改核心网络设置之前，务必通过 LuCI 界面或 SSH 执行：

1. **Web 界面一键备份**：登录 OpenWrt 后台 → **「系统（System）→ 备份与升级（Backup / Flash Firmware）」** → 点击 **“生成备份（Generate archive）”**，将 `.tar.gz` 配置备份包下载保存到您电脑桌面。
2. **SSH 记录初始防火墙与 DNS 基准**：

```bash
# 将关键网络与 DNS 配置在本地 /root 备份一份（注意 /tmp 重启会清空，重要备份放电脑本地）
tar -czf /tmp/pre-proxy-backup.tar.gz /etc/config/network /etc/config/dhcp /etc/config/firewall
```

3. **开启前先在笔记本准备好 SSH 工具与有线网线**：尽量不要仅靠手机连路由器 Wi-Fi 来调试路由器透明代理！一旦插件把无线桥接或 DNS 搞挂，手机直接断网，而用笔记本**有线直连路由器 LAN 口**哪怕没网关也能随时用固定 IP SSH 连进去救场。

### 2. 一旦发生全屋断网 / LuCI 进不去的 3 级救砖回滚步骤

#### 第一级：还能通过 SSH 连入路由器（最常见，90% 问题在此解决）

哪怕所有网页都打不开、域名解析全部挂掉，只要路由器 LAN 口 DHCP 还在工作（或者电脑手动设置了同网段静态 IP，如路由器为 `192.168.1.1`，电脑设 `192.168.1.100` / 子网掩码 `255.255.255.0`），通常依然可以通过 IP 直接 SSH 登录：

```bash
# 通过物理 LAN 口直连 IP 登录路由器
ssh root@192.168.1.1
```

连入后立刻执行“止血停机”操作，先恢复全屋正常国内直连上网，再慢慢看日志排错（以各插件对应服务名为例）：

```bash
# 按您安装的插件名称停止并禁用开机自启（以下按需挑对应那一行执行）
/etc/init.d/openclash stop && /etc/init.d/openclash disable
# 或 PassWall2：
# /etc/init.d/passwall2 stop && /etc/init.d/passwall2 disable
# 或 Nikki：
# /etc/init.d/nikki stop && /etc/init.d/nikki disable
# 或 HomeProxy：
# /etc/init.d/homeproxy stop && /etc/init.d/homeproxy disable

# 重启防火墙与 dnsmasq 清理残留规则
/etc/init.d/firewall restart
/etc/init.d/dnsmasq restart
```

#### 第二级：能进后台但 `dnsmasq` 被改乱导致一直无法解析任何域名

检查 `/etc/config/dhcp` 中是否残留了已被卸载插件写入的 `noresolv`、`server='127.0.0.1#xxxx'` 等无效上游转发端口。将备份的 `/etc/config/dhcp` 还原后重启 `dnsmasq` 即可立刻恢复解析。

#### 第三级：`/overlay` 空间彻底写满或系统配置彻底损坏无法 SSH（Failsafe 安全模式救砖）

如果因为塞满 Flash 导致路由器无限重启或彻底无法正常进入系统：
1. 给电脑有线网卡设置静态 IP `192.168.1.2`，子网掩码 `255.255.255.0`，网线插入路由器 LAN 口。
2. 路由器断电重启，在系统指示灯开始规律快闪的最初几秒内，连续点按机身上的 **Reset / WPS 按键**，直至指示灯进入**极速高频闪烁**（代表成功进入 OpenWrt 原生 **Failsafe 安全模式**，此时不加载出问题的第三方插件与用户配置）。
3. 电脑通过 `ssh root@192.168.1.1`（Failsafe 模式下通常无需密码）连入后，挂载只读根文件系统或直接清空用户覆盖层恢复出厂：

```bash
# 在 Failsafe 安全模式下挂载分区并仅删除出问题的第三方配置，或直接还原出厂 overlay
mount_root

# 若只想清空错误配置恢复干净初始状态，再导入刚才下载到电脑的备份包：
firstboot -y && reboot now
```

重启后路由器将回到干干净净的初始固件状态，登录 LuCI 后台上传您第一步保存好的 `.tar.gz` 备份包即可满血复活。更多关于订阅格式解析失败、DNS 泄露或协议兼容排查，请配合阅读 [网络线路与协议百科](/network/) 与 [网络故障诊断手册](/diagnostics/)。

---

## 常见问题解答（AEO / FAQ）

### OpenWrt 软路由选择 OpenClash、PassWall2 还是 Nikki 时，最先需要检查什么？

安装任何软路由插件前，必须先核对您的路由器固件版本（OpenWrt 22.03+ 已转向 firewall4/nftables 而非旧 iptables）、CPU 架构、剩余 Flash 存储空间以及内核依赖包是否匹配，并提前导出配置备份以防固件失联。

### 可以在同一台 OpenWrt 路由器上同时安装并开启 OpenClash 和 PassWall2 吗？

绝对不建议同时开启两个及以上透明代理插件。它们都会向 nftables 或 iptables 注入劫持规则并争抢本地 53 端口 DNS 转发权限，同时启用极易导致全屋局域网瞬间断网、路由表死循环甚至管理后台无法打开。

### 为什么新版 OpenWrt 23.05 或 24.10 安装老教程里的插件 ipk 时，提示找不到 iptables 或 kmod-ipt-tproxy？

OpenWrt 自 22.03 起已全面弃用传统的 iptables（fw3），全面转向基于 Linux 内核 nftables 的 firewall4（fw4）防火墙架构。若强行在纯 fw4 固件上安装未适配 nftables 的老旧插件包，不仅会导致依赖报错，还可能破坏系统防火墙完整性；此时应改选原生适配 fw4 的 Nikki、HomeProxy 或新版 OpenClash/PassWall2。

### HomeProxy 能在所有官方原版 OpenWrt 硬路由上直接 opkg install 安装吗？

不能保证。根据 HomeProxy 官方仓库说明，该项目主要面向 ImmortalWrt 环境并明确针对 ARM64 与 AMD64 等架构优化，涉及特定系统组件与防火墙集成；在非 ImmortalWrt 或小内存低端硬路由上切勿盲目照搬安装命令。

### OpenWrt 24.10 之后官方快照与部分分支为什么提示找不到 opkg 命令了？

OpenWrt 社区正逐步从传统的 opkg 包管理器迁移至更现代、性能更高的 apk（Alpine Package Keeper）包管理体系（在部分 Snapshot 与新分支中已落地）。安装软件前需先确认当前固件搭载的是 opkg 还是 apk，切勿把适用于 opkg 的 ipk 安装指令直接套用在 apk 环境。

### 路由器只有 16MB 甚至 8MB Flash 闪存，能顺畅运行 OpenClash 吗？

非常困难且极易“撑爆空间导致配置无法保存或变砖”。OpenClash 及其依赖（ruby/bash/curl/dnsmasq-full 等）加上 Mihomo 内核二进制和 GeoIP/GeoSite 规则库，动辄占用 20MB–40MB 以上空间；小闪存硬路由（如 16MB Flash）通常更适合先做极简精简或改用轻量级终端直装客户端，而软路由主力建议至少具备 128MB 以上可用存储与 512MB 以上内存。

### Nikki 明确要求什么固件环境，为什么在 OpenWrt 23.05 上不能承诺直接使用最新版？

根据 Nikki（luci-app-nikki）项目官方 README 明确前置条件，当前版本要求 OpenWrt 24.10 及以上版本、Linux 内核不低于 5.13，且基于 firewall4 架构运行；旧版 OpenWrt 23.05 及更早内核缺少相应内核模块与固件生态支持，不能按最新版直接承诺兼容。

### 没有图形桌面环境的 Ubuntu/Debian 服务器或 NAS，怎么部署带网页管理界面的代理网关？

推荐使用 v2rayA。它采用后端核心与 Web UI 分离的架构，可通过 systemd 服务（systemctl enable --now v2raya）在后台长期守护运行，管理员只需在同局域网电脑浏览器打开 2017 端口的网页控制台即可导入订阅、管理节点并开启透明代理。

### Linux 桌面端开启代理后，为什么 sudo apt update 或 Docker 拉取镜像依然走直连？

sudo 会出于安全策略默认重置大部分普通用户的 http_proxy/https_proxy 环境变量，而 Docker Daemon（dockerd）作为独立系统守护进程运行在 root 上下文，既不读取桌面系统代理也不会继承终端 Shell 变量。需要分别配置 /etc/apt/apt.conf.d/ 代理文件或 Docker systemd drop-in 环境变量，或者直接启用客户端 TUN 虚拟网卡接管系统路由。

### 安装或升级 OpenWrt 插件操作失误导致路由器彻底断网进不去 LuCI 后台，怎么救砖回滚？

提前预防胜于救砖：操作前务必在「系统 → 备份/升级」下载完整备份包，或使用命令导出 /etc/config/ 关键文件。若已断网但网口物理连通，可尝试给电脑手动配置路由器同网段静态 IP 通过 SSH（ssh root@192.168.1.1）连入，先停止并禁用报错插件服务、重启 firewall 与 dnsmasq；若核心系统损坏无法 SSH，则可利用路由器硬件 Reset 按键进入 Failsafe 安全模式挂载覆盖层执行 firstboot 恢复出厂或还原备份。
