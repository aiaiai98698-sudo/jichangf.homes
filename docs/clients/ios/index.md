---
title: iOS / iPadOS 代理客户端指南：11 款主流应用、商店合规与 50MB 内存边界实战
seoTitle: iPhone/iPad 机场客户端指南：Shadowrocket、Stash、Quantumult X、Surge 5 与 sing-box 对比
h1: iOS / iPadOS 代理客户端指南：11 款主流软件对照、账号安全边界与 NetworkExtension 调优
description: 覆盖 iOS/iPadOS 11 款主流代理客户端（Shadowrocket、Stash、Quantumult X、Surge 5、sing-box 等），解析外区商店合规、严防共享账号锁机与 50MB 内存红线。
shortTitle: iOS / iPadOS 客户端
categoryLabel: F-Guide · iOS 平台
sourceStatus: user_supplied
sourceLabel: 客户端知识库 V2.0
schemaType: TechArticle
publishedAt: "2026-12-10"
updatedAt: "2026-12-10"
faqs:
  - q: 为什么在国区 App Store 搜不到 Shadowrocket（小火箭）等软件？
    a: 上述苹果代理客户端由于地区合规与上架策略，目前主要在非中国大陆区的 App Store 商店发行且大多为付费买断或内购软件。切勿从不明网站购买或登录陌生人公开的共享 Apple ID，以免遭遇设备锁机风险。
  - q: 买了机场套餐就一定免费包含 Shadowrocket 软件本身吗？
    a: 不包含。机场订阅费用与 App Store 客户端软件购买属于完全不同的两个商品；不过部分提供自研客户端的品牌可能通过特定渠道分发自有应用。
  - q: 为什么绝对不能在 iPhone 的「设置」顶部登录别人分享的 Apple ID 来下载小火箭？
    a: 在系统「设置」主入口登录他人 Apple ID 会同步绑定「查找我的 iPhone」与 iCloud 锁。一旦账号持有者恶意在云端触发“丢失模式”或远程抹除，您的手机将被彻底锁死并无法自行解锁；即便必须切换账号也只应在 App Store 右上角登录且绝不关联 iCloud，更不建议使用公开共享账号。
  - q: 为什么 iOS 上的 Shadowrocket、Stash 或 Surge 导入超大机场规则集后频繁自动断开重连？
    a: 这是苹果系统对第三方 VPN 扩展进程（NetworkExtension / PacketTunnelProvider）施加的严格约 50MB 物理内存上限所致。当配置文件包含数十万条复杂正则规则、庞大 GeoIP/GeoSite 数据库或同时加载过多 JavaScript 重写脚本时，内存一旦触及红线就会被系统 Jetsam 机制瞬间强杀重启。
  - q: 已经购买了 Surge 5（iOS），能不能直接在 MacBook 上免费激活 Surge Mac？
    a: 不能。Surge 5（iOS/iPadOS）与 Surge Mac 属于完全独立的两套软件授权体系。iOS 版通过 App Store 内购解锁，Mac 版通过开发者官网独立销售许可证，两者互不通用。
  - q: Stash 和 Shadowrocket（小火箭）在 iPhone 上应该怎么选择？
    a: Shadowrocket 以一次性买断、轻量高效、订阅格式通吃和低内存占用著称，适合绝大多数日常使用用户；Stash 则原生贴近 Clash YAML 与 Mihomo 策略组/覆写体系，适合习惯在桌面端 Clash Verge Rev 上维护统一配置文件的用户。
  - q: iOS 上搜索 OneClick 或 sing-box 时出现多个同名软件，怎么防止下到山寨盗版？
    a: 切勿仅凭搜索关键词排序或图标相似度点击下载。必须核对 App Store 产品唯一数字 ID 与开发者名称（例如 OneClick 唯一核验页面为 id1545555197，sing-box 需以官方文档列出的 SFI 入口为准），山寨仿冒软件常通过内嵌高额自动续费订阅陷阱骗取扣费。
  - q: Potatso 以前是不是只支持旧版 Shadowsocks，现在能用 Clash 或现代协议吗？
    a: 不能再用老印象概括。根据最新商店核验资料，Potatso 当前版本说明已记录兼容 Mihomo（Clash）配置，并采用月订阅、年订阅或一次性购买等多种内购形态，实际协议支持与收费规则需以 App Store 实时页面说明为准。
  - q: iPhone 开启代理后如何通过“按需连接（On-Demand）”实现连接指定 Wi-Fi 自动关闭、切到蜂窝流量自动开启？
    a: 在 Shadowrocket、Stash 或 Surge 5 的按需连接（On-Demand）规则中，可配置特定信任 Wi-Fi 的 SSID 列表为“断开（Disconnect）”，其余移动网络或公共 Wi-Fi 默认为“连接（Connect）”。这样既能在已配置旁路由的家中自动退让，又能在外出时无缝自动接管保护。
  - q: 开启代理后 iPhone 明显掉电变快或机身发热，常见原因和省电优化怎么做？
    a: 常见原因包括：开启了高频后台测速或自动故障转移 Ping、导入了过大的广告拦截/分流规则集导致 NE 扩展反复崩溃重启、或部分 App 在无网络权限时陷入高频重试循环。建议精简分流规则集至 5 万条以内、关闭不必要的全局 HTTPS 解密（MITM），并选用按需连接策略。
---

# iOS / iPadOS 代理客户端指南：11 款主流软件对照、账号安全边界与 NetworkExtension 调优

> **核心结论（Answer-First）：** 在 iPhone 与 iPad 上配置代理环境，必须建立三条不可动摇的认知边界：**第一，客户端软件（App Store 付费买断或内购）与机场流量订阅属于完全独立的两个商品**；**第二，绝不在设备「设置」中登录陌生人公开的共享 Apple ID，防范 iCloud 远程锁机勒索**；**第三，苹果系统对后台网络扩展（NetworkExtension）设有约 50MB 的严格内存上限，精简规则集、核实正版开发者 ID 并善用按需连接（On-Demand）是保证全天不断流的关键。**

---

## 一、iOS / iPadOS 全量 11 款主流客户端档案对照

根据 [全平台 28 份代理客户端档案](/clients/)，目前苹果移动生态主流合规客户端共收录 **11 款**。这些应用分布在“一次性买断商业软件”、“内购/订阅制专业软件”与“开源跨平台新锐”三大阵营：

| 客户端名称 | 授权与付费模式（以商店实时为准） | 底层生态与核心能力 | 官方唯一核验入口 | 典型适用人群与边界提示 |
|---|---|---|---|---|
| **Shadowrocket** | 一次性买断收费 | 多协议通吃（SS/VMess/VLESS/Trojan/Hysteria 2 等）、轻量规则分流 | [App Store (id932747118)](https://apps.apple.com/us/app/shadowrocket/id932747118) | **最普及主力选择**：内存占用极低、支持几乎所有机场通用与专属兼容订阅 |
| **Stash** | 收费应用（含商店内购/买断形态） | 原生适配 Clash YAML 规则、策略组、覆写与脚本（兼容 Mihomo 生态） | [App Store (id1596063349)](https://apps.apple.com/us/app/stash-rule-based-proxy/id1596063349) | 桌面端已使用 Clash Verge Rev / OpenClash，希望移动端无缝同步 YAML 逻辑的用户 |
| **Quantumult X** | 一次性买断收费 | 高级规则体系、HTTP 重写、Task 脚本、精细 DNS 控制 | [App Store (id1443988620)](https://apps.apple.com/us/app/quantumult-x/id1443988620) | 偏好请求重写、定时任务脚本与界面视觉反馈的进阶玩家（**不直接解析标准 Clash YAML**） |
| **Surge 5** | 免费下载 + 高级功能订阅/买断内购 | 专业网络调试、MITM 抓包、模块编排、智能规则诊断 | [App Store (id1442620678)](https://apps.apple.com/us/app/surge-5/id1442620678) | 网络工程师与重度规则开发者（**注意与 Surge Mac 授权完全独立**） |
| **sing-box for iOS** | 官方免费开源发行（简称 SFI） | 原生 `sing-box` JSON 配置、最新传输协议栈 | [官方 Apple 分发文档](https://sing-box.sagernet.org/clients/apple/) | 熟悉 `sing-box` 原生结构与 SFI/SFM/SFT 家族生态的用户（商店名可能变动，须从文档复核） |
| **Streisand** | 免费基础 + 商店内购（以商店实时为准） | 支持 VLESS、VMess、Trojan、Hysteria 等主流协议与轻量配置 | [App Store (id6450534064)](https://apps.apple.com/us/app/streisand/id6450534064) | 希望快速导入常见节点 URI 或轻量尝试现代传输协议的用户 |
| **Potatso** | 月订阅 / 年订阅 / 一次性购买 | 当前商店说明兼容 Mihomo（Clash）规则并支持现代协议 | [App Store (id1239860606)](https://apps.apple.com/us/app/potatso/id1239860606) | 老牌软件转型期用户；注意区分历史旧版描述与现行订阅内购条目 |
| **OneClick** | 免费基础体验（具体以商店为准） | 轻量级支持 Shadowsocks、Trojan、VMess 及订阅链接 | [App Store (id1545555197)](https://apps.apple.com/us/app/oneclick-safe-easy-fast/id1545555197) | **务必核对产品 ID `id1545555197` 与开发者身份**，严防搜索框同名仿冒应用 |
| **Hiddify** | 开源免费（五端统一） | `Xray-core` / `sing-box` 双生态，自动兼容多种订阅 | [GitHub 官方仓库](https://github.com/hiddify/hiddify-app) | 跨五端设备统一界面管理、不折腾规则语法的入门用户 |
| **Karing** | 开源免费（五端统一） | `sing-box` 内核，擅长多订阅合并与 Clash/sing-box 规则转换 | [GitHub 官方仓库](https://github.com/KaringX/karing) | 同时持有多个机场订阅需要合并分流规则的用户 |
| **Clash Mi** | 开源免费（五端统一） | `Mihomo` 内核，原生 YAML 配置文件解析 | [GitHub 官方仓库](https://github.com/KaringX/clashmi) | 习惯 Mihomo 体系且追求免费轻量跨端一致体验的用户 |

---

## 二、收费买断体系与机场订阅独立边界（避坑第一课）

初次接触苹果端代理工具的用户，最容易在以下两个财务认知上踩坑：

### 1. “买了机场套餐 ≠ 送了 Shadowrocket 软件”

苹果生态中的第三方代理客户端（Shadowrocket、Stash、Quantumult X、Surge 5）由各自独立的软件开发商或个人开发者研发上架，**所有软件买断费或内购费均通过苹果 App Store 支付给软件开发者，与机场服务商没有任何资金分成或捆绑关系**。
反之亦然：在 App Store 花费几美元买完 Shadowrocket（小火箭）后，打开软件里面是完全空白的——它只是一个本地浏览器般的“播放器外壳”，您还需要另行导入合法可用的机场订阅链接或自建服务器节点参数才能联网。

当然，市面上也有部分机场品牌同时提供“自研专属客户端”与“第三方订阅支持”（例如 [光速云](/brands/guangsuyun/) 既提供自有软件，也支持向第三方 Shadowrocket/Clash 导入订阅；而 [快狸](/brands/kuaili/) 资料则明确限制第三方通用订阅仅限一次性套餐）。下单机场前务必确认您手中的 iOS 客户端在对方的支持边界之内。

### 2. 警惕 App Store 里的“伪装免费试用 + 天价周订阅”山寨应用

由于 Shadowrocket 等正版应用在中国大陆区下架，部分黑产团队会在多国商店注册大量名称带有“Shadow / Rocket / Proxy / VPN”字样的山寨壳应用，甚至花钱购买 App Store 搜索广告位排在第一名。
- **典型诈骗套路**：下载免费，打开弹出“开启 3 天免费试用”，实则诱导用户双击侧边电源键面容 ID 授权**每周高达几十美元的自动续费扣款**，且根本无法正常导入主流订阅或节点速度极差。
- **唯一防线**：不要直接在商店搜索框凭感觉下载，务必先核对上方表格中的 **官方产品 ID 数字串** 与 **开发者英文名称**，点击直达链接确认无误后再购买。

---

## 三、海外区 App Store 合规提示与“共享 Apple ID 锁机诈骗”防骗专题

由于合规上架政策限制，上述 11 款工具目前几乎均仅在**非中国大陆区（如美区、港区、日区、台区等）App Store** 提供下载或内购。许多新手为了省去注册与外币支付麻烦，去搜索引擎或电报群寻找“免费共享小火箭 Apple ID”——**这是整个苹果设备使用史上最危险的操作之一，每年都有大量用户的 iPhone 因此变砖被勒索。**

### 1. 诈骗分子如何用“共享 Apple ID”锁死您的手机？

苹果安全机制区分两个完全不同的登录位置，但绝大多数普通用户分不清：
- **错误位置（致命！）**：打开手机 **「设置」→ 最顶部的个人头像框（Apple ID / iCloud）** 退出自己的账号，登录陌生人提供的共享账号。一旦登录此处，该账号便自动接管了这台 iPhone 的 **iCloud 云端控制权与“查找我的 iPhone（Activation Lock 激活锁）”**。
- **诈骗过程**：黑产团队先故意在全网免费散布这个已购 Shadowrocket 的账号密码；等几十名受害者在「设置」里登录后，后台立刻把账号设为 **“丢失模式”** 或发起 **“远程抹除设备”**。此时手机屏幕立刻黑屏锁死并弹出勒索微信/电报联系方式，要求支付数百至上千元解锁费；即便您拿着手机去 Apple 官方直营店，因为云端激活锁在骗子名下且您无法提供该共享账号的所有权证明，官方也无法帮您解锁！

### 2. 安全合规的唯一正确姿势

1. **绝不使用陌生人公开共享的 Apple ID**：哪怕对方承诺“只在商店登录”，一旦密码在后台被修改或遭遇二次验证卡死，同样可能导致已装应用后续无法更新甚至账号风控。
2. **自行注册并保管个人海外区 Apple ID**：如果您确有海外应用（如境外开发者工具、ChatGPT 官方客户端等）合规使用需求，应通过苹果官网正规流程自行注册一个归属自己邮箱与手机号的海外区账号，开启双重认证并自行保管密码，消费则通过正规渠道购买官方礼品卡兑换充值。
3. **即便切换个人账号也坚持“只登商店、不动设置”**：永远保持手机主「设置 → iCloud」里始终是您自己的主账号；仅打开 **App Store 蓝色图标 → 点击右上角个人头像 → 滑到最底部退出登录**，在此处临时切换海外区个人账号下载更新应用，下载完成后立刻切回您日常使用的主账号。这样即使发生任何账号异常，也绝不可能波及设备的 iCloud 激活锁。

---

## 四、iOS `NetworkExtension` 50MB 内存红线与规则精简实操

很多用户换了最新款 1TB 存储、8GB 内存的 iPhone Pro 机型后，依然纳闷：**“为什么我刚买的顶级手机，在开启机场的‘全量去广告 + 全球分流超大规则’后，刷视频几分钟网络就突然卡死断流，几秒后又恢复？”**

这并不是节点不稳定，而是触发了苹果操作系统的底层保护机制——**`NetworkExtension`（简称 NE）内存硬限制**。

### 1. 为什么 8GB 内存的 iPhone 只给代理内核分配 ~50MB？

在 iOS / iPadOS 沙盒架构中，所有第三方代理客户端的主界面 App 仅在您打开屏幕操作时才占用较大内存；而真正负责在后台持续拦截和转发全机流量的，是一个独立的系统扩展进程 **`PacketTunnelProvider`（属于 `NetworkExtension` 框架）**。

为了防止第三方后台网络服务耗尽手机内存导致微信、电话等系统基础进程卡顿，苹果 iOS 内核（Jetsam）长期为 `PacketTunnelProvider` 设定了极其苛刻的 **约 50MB 物理内存硬上限（部分新版本系统略微浮动但仍在数十 MB 量级）**。一旦该扩展进程瞬时内存占用超过阈值，iOS 系统会在毫秒级不经任何弹窗直接将其 **OOM（Out of Memory）强杀**，随后客户端触发自动重连——表现在用户体感上，就是**每隔一两分钟全机断网卡顿 2–3 秒、正在进行的游戏或语音通话瞬间掉线、且客户端运行日志中频繁出现重启记录**。

### 2. 最容易撑爆 50MB 内存的四大元凶与瘦身方案

| 内存超标诱因 | 底层消耗机理 | 可逆瘦身优化建议 |
|---|---|---|
| **1. 超大型冗余规则集（Rule-Set）** | 某些第三方大合集规则动辄包含 15 万至 30 万条域名/IP/关键词，在内存中构建前缀树（Trie）与正则对象就会吃掉 35MB+ 内存 | 放弃“大而全”的二十万行规则，改用现代精简版规则（如常见机场标准分流规则通常在 2–5 万条以内），或开启 `GEOIP` / `RULE-SET` 精简模式（仅保留常用海外与国内核心列表） |
| **2. 庞大的全量 GeoIP / GeoSite 数据库** | 完整版多国 `geosite.dat` 与 `geoip.dat` 动辄数十 MB，加载进内存解析直接逼近红线 | 在客户端设置中启用“按需懒加载 / 精简版 CN 数据库（仅含中国大陆 IP 段与常用服务域名）”，或优先采用支持二进制规则集（`.srs` / `.mrs`）的现代配置格式 |
| **3. 过多的 MITM（HTTPS 解密）主机名与 JS 重写脚本** | 对几十个视频、社交 App 开启全量 MITM 证书解密并挂载数十个去广告脚本，导致内存暴涨且极其耗电 | **非必要不开 MITM**；仅针对确需调试的 1–2 个目标域名开启，日常防广告优先用 DNS 或普通域名拒绝规则（`REJECT`）替代包体篡改脚本 |
| **4. 高并发连接未及时回收（尤其 UDP/QUIC 场景）** | 浏览海量缩略图瀑布流、BT 下载或某些高频发包应用产生上千个并发 NAT 映射表项 | 在客户端高级设置中适当调低并发测速线程数，关闭不需要的“启动时并发测速全部 100 个节点”，改为手动或仅测当前分组 |

---

## 五、按需连接（On-Demand）、多设备协同与 iOS 省电逻辑

移动端电池容量有限，如何让代理客户端做到“需要时毫秒接管、不需要时零存在感”？核心依靠 iOS 原生支持的 **`On-Demand`（按需连接）** 与 **分场景策略**。

### 1. 按需连接（On-Demand）的典型实战场景

以 **Shadowrocket**、**Stash** 与 **Surge 5** 为例，均内置“按需连接”规则引擎，允许根据当前网络接口变化自动触发动作：

1. **家庭软路由 / 旁路由退让场景**：如果您家中已经部署了 [OpenWrt 软路由透明代理](/clients/linux-openwrt/)，回到家连上家里的 `Home-5G` Wi-Fi 后再在手机上开着小火箭属于“双重代理套娃”，不仅速度打折还白耗手机电量。此时只需在客户端设置：
   - **当 Wi-Fi SSID 等于 `Home-5G` 时 → 动作设为 `断开（Disconnect）`**
   - **当切换至“蜂窝移动网络”或其他未知公共 Wi-Fi 时 → 动作设为 `连接（Connect）`**
   配置完毕后，您进家门连上 Wi-Fi 手机右上角 VPN 图标自动熄灭，出门离开 Wi-Fi 覆盖范围瞬间自动接管，全程零手动干预。
2. **iPadOS 台前调度与多设备共享提醒**：在 iPad 或 iPhone 开启本地局域网共享（允许同局域网 Switch 游戏机或另一台电脑通过 HTTP 端口接入）时，务必记得手机熄屏后 iOS 会迅速休眠后台网络共享端口；如需长时间给游戏机做局域网加速，更推荐直接在电脑或 [OpenWrt 软路由](/clients/linux-openwrt/) 部署网关。

### 2. iOS 省电与防发热调优 5 条准则

1. **避免长期运行高 CPU 损耗的并发测速**：不要开启“每隔 5 分钟自动对全部节点做一次 URL-Test”，优先采用人工切换节点或较长间隔（如 30 分钟以上）健康检查。
2. **关闭无用本地日志记录级别**：调试完成后，将日志级别从 `Debug / Verbose` 改回 `Warning` 或 `Error`，避免持续向闪存写入海量文本日志消耗电量与闪存寿命。
3. **排查“死循环联网”的个别应用**：如果在统计列表中发现某款 App 在代理拦截下每分钟发出数千次 `REJECT` 重试请求，将其从屏蔽改为直连或关闭该应用的后台 App 刷新，可立即大幅降温省电。
4. **Hysteria 2（QUIC）在弱网下的电量权衡**：基于 UDP 的 `Hysteria 2` 协议在地铁、高铁或高丢包 Wi-Fi 下能显著提升吞吐，但高频加密 UDP 包在部分老款 iPhone 基带上发热量略高于标准 TCP TLS；在网络环境良好的 Wi-Fi 下日常使用，标准 `VLESS Reality` 或 `Trojan` 往往更凉快省电。
5. **保持系统与客户端版本同步**：及时在正规海外区商店更新至最新稳定版，开发者通常会在新版中持续针对苹果最新 iOS 大版本的 `NetworkExtension` 内存调度机制进行底层修复。

如需排查 iOS 上遇到“能连接但浏览器打不开”“AI 工具风控提示不可用”等具体问题，请继续查阅 [网络故障诊断手册](/diagnostics/) 或对比 [网络线路与协议百科](/network/)。

---

## 六、iOS 主流客户端配置格式边界与系统网络冲突排查

在苹果移动端，不同软件不仅收费方式与内存特性迥异，对机场订阅格式的解析逻辑也完全不同。同时，iOS 原生内置的一些“智能网络增强功能”如果配置不当，也会在无形中与 `NetworkExtension` 产生流量抢占。

### 1. 五类主流 iOS 客户端的配置文件互操作性对照

- **Shadowrocket（通用订阅 + 轻量 `.conf`）**：兼容性最广的“瑞士军刀”。既可以直接导入绝大多数机场提供的通用 Base64/SIP008 节点订阅，也能识别大量主流协议 URI，并配合内置轻量级 `.conf` 分流规则运行，迁移成本最低。
- **Stash & Clash Mi（标准 Clash YAML 生态）**：专为 Clash/Mihomo 配置体系打造，直接导入机场后台的 Clash YAML 订阅即可保留完整的策略组、自动测速与规则集结构，但同样要注意在 iOS 上精简超大外部 `rule-provider` 以免触及 50MB 内存上限。
- **Quantumult X（圈X专用 `.conf` 体系）**：采用独立设计的 INI 风格分段配置文件（`[server_remote]`、`[filter_remote]`、`[rewrite_remote]`、`[mitm]`）。**不能把标准 Clash YAML 链接直接当作完整配置文件导入 Quantumult X**；若机场未提供圈X专属订阅接口，通常需要依赖规范的资源解析器或只导入纯节点订阅后手动挂载精简规则集。
- **Surge 5（Surge `.conf` 与模块 `.sgmodule` 体系）**：同样采用高度工程化的 INI 分段配置格式，与 Quantumult X 在具体指令关键字、脚本 API 及模块语法上不完全通用，不能互相直接复制粘贴整份配置。
- **sing-box for iOS / Karing / Hiddify（`sing-box` JSON 与跨端兼容）**：`SFI` 侧重原生 `sing-box` JSON 配置标准，而 `Karing` 与 `Hiddify` 面向跨五端用户提供了自动识别多格式订阅的友好适配层。

### 2. iOS 原生“无线局域网助理”与“iCloud 专用代理（Private Relay）”冲突提示

1. **关闭或留意“无线局域网助理（Wi-Fi Assist）”**：位于 **「设置 → 蜂窝网络」** 最底部。当室内 Wi-Fi 信号波动时，iOS 会自动同时启用蜂窝数据辅助传输，这种双链路并发切换偶尔会让正在长连接的 `PacketTunnelProvider` 会话短暂断链或出现出口 IP 突然跳变。在 Wi-Fi 稳定环境或高频使用按需连接时，关闭该项可明显提升稳定性。
2. **警惕苹果 iCloud+ 自带“专用代理（Private Relay）”的嵌套冲突**：如果您订阅了 iCloud+ 并开启了 **「设置 → 个人头像 → iCloud → 专用代理」**，Safari 浏览器会尝试把流量加密送往苹果中继服务器；当同时开启 Shadowrocket、Stash 或 Surge 5 等第三方 `NetworkExtension` 代理时，可能出现 Safari 提示“专用代理不可用”、网页加载明显变慢或分流规则无法命中预期域名。建议在使用第三方代理客户端期间，暂时将 iCloud 专用代理保持关闭状态，以免形成双重中继冲突。
3. **关闭“限制 IP 地址跟踪”对本地网关调试的干扰**：在连接家庭软路由（如 [OpenWrt](/clients/linux-openwrt/) 旁路由）测试局域网或需要精准规则分流时，若某 Wi-Fi 详情页开启了针对苹果自有追踪保护的特定中继特性，可按需核对对比测试，避免定位困难。

---

## 常见问题解答（AEO / FAQ）

### 为什么在国区 App Store 搜不到 Shadowrocket（小火箭）等软件？

上述苹果代理客户端由于地区合规与上架策略，目前主要在非中国大陆区的 App Store 商店发行且大多为付费买断或内购软件。切勿从不明网站购买或登录陌生人公开的共享 Apple ID，以免遭遇设备锁机风险。

### 买了机场套餐就一定免费包含 Shadowrocket 软件本身吗？

不包含。机场订阅费用与 App Store 客户端软件购买属于完全不同的两个商品；不过部分提供自研客户端的品牌可能通过特定渠道分发自有应用。

### 为什么绝对不能在 iPhone 的「设置」顶部登录别人分享的 Apple ID 来下载小火箭？

在系统「设置」主入口登录他人 Apple ID 会同步绑定「查找我的 iPhone」与 iCloud 锁。一旦账号持有者恶意在云端触发“丢失模式”或远程抹除，您的手机将被彻底锁死并无法自行解锁；即便必须切换账号也只应在 App Store 右上角登录且绝不关联 iCloud，更不建议使用公开共享账号。

### 为什么 iOS 上的 Shadowrocket、Stash 或 Surge 导入超大机场规则集后频繁自动断开重连？

这是苹果系统对第三方 VPN 扩展进程（NetworkExtension / PacketTunnelProvider）施加的严格约 50MB 物理内存上限所致。当配置文件包含数十万条复杂正则规则、庞大 GeoIP/GeoSite 数据库或同时加载过多 JavaScript 重写脚本时，内存一旦触及红线就会被系统 Jetsam 机制瞬间强杀重启。

### 已经购买了 Surge 5（iOS），能不能直接在 MacBook 上免费激活 Surge Mac？

不能。Surge 5（iOS/iPadOS）与 Surge Mac 属于完全独立的两套软件授权体系。iOS 版通过 App Store 内购解锁，Mac 版通过开发者官网独立销售许可证，两者互不通用。

### Stash 和 Shadowrocket（小火箭）在 iPhone 上应该怎么选择？

Shadowrocket 以一次性买断、轻量高效、订阅格式通吃和低内存占用著称，适合绝大多数日常使用用户；Stash 则原生贴近 Clash YAML 与 Mihomo 策略组/覆写体系，适合习惯在桌面端 Clash Verge Rev 上维护统一配置文件的用户。

### iOS 上搜索 OneClick 或 sing-box 时出现多个同名软件，怎么防止下到山寨盗版？

切勿仅凭搜索关键词排序或图标相似度点击下载。必须核对 App Store 产品唯一数字 ID 与开发者名称（例如 OneClick 唯一核验页面为 id1545555197，sing-box 需以官方文档列出的 SFI 入口为准），山寨仿冒软件常通过内嵌高额自动续费订阅陷阱骗取扣费。

### Potatso 以前是不是只支持旧版 Shadowsocks，现在能用 Clash 或现代协议吗？

不能再用老印象概括。根据最新商店核验资料，Potatso 当前版本说明已记录兼容 Mihomo（Clash）配置，并采用月订阅、年订阅或一次性购买等多种内购形态，实际协议支持与收费规则需以 App Store 实时页面说明为准。

### iPhone 开启代理后如何通过“按需连接（On-Demand）”实现连接指定 Wi-Fi 自动关闭、切到蜂窝流量自动开启？

在 Shadowrocket、Stash 或 Surge 5 的按需连接（On-Demand）规则中，可配置特定信任 Wi-Fi 的 SSID 列表为“断开（Disconnect）”，其余移动网络或公共 Wi-Fi 默认为“连接（Connect）”。这样既能在已配置旁路由的家中自动退让，又能在外出时无缝自动接管保护。

### 开启代理后 iPhone 明显掉电变快或机身发热，常见原因和省电优化怎么做？

常见原因包括：开启了高频后台测速或自动故障转移 Ping、导入了过大的广告拦截/分流规则集导致 NE 扩展反复崩溃重启、或部分 App 在无网络权限时陷入高频重试循环。建议精简分流规则集至 5 万条以内、关闭不必要的全局 HTTPS 解密（MITM），并选用按需连接策略。
