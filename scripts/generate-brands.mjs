#!/usr/bin/env node
/**
 * 基于 data/brands.json、data/plans.json 与差异化品牌专项档案（brandProfiles），
 * 生成第 16–34 家常规及历史品牌规范页（#01–#15 已独立深度撰稿，不覆盖）。
 */
import fs from 'node:fs';
import path from 'node:path';

const brands = JSON.parse(fs.readFileSync('data/brands.json', 'utf8'));
const plans = JSON.parse(fs.readFileSync('data/plans.json', 'utf8'));

// 为 #16–#34 建立差异化、去模板化的专档摘要与研究角度（严禁复用统一套话，严禁虚构实测）
const brandProfiles = {
  'xiaoming-cloud': {
    answerFirst: '小明 Cloud（第 16 号）在全库以“极低单价 + 全年总流量池”独树一帜：月付 5 元 600GB、7.9 元 1500GB、16 元 3000GB；两档 365 天套餐（20 元 600GB 与 40 元 2000GB）依据附录 A 明确界定为“全年总可用额度”，并非每月重置。',
    focusHeading: '月付超低价与“365 天总量池”财务口径拆解',
    focusBody: '与主流 20–25 元按月重置机场不同，小明 Cloud 的 20 元/365 天对应全年合计 600GB（算术均值约 50GB/月，跨月不作废但用尽即止）。原档案未记载具体传输协议与客户端白名单，极端低价往往伴随高峰调度或带宽约束未知，下单宜从 5 元单月起测。',
    pricingIntro: '五档价格覆盖月付 5–16 元与 365 天 20–40 元，两类周期计费口径不可混算。',
    compatSummary: '通用与专属客户端条件在 V2.2 原清单中均未列明；选型前需注册面板查看支持的订阅格式（Clash/VLESS/Shadowrocket 等）。',
    compareParagraph: '对比光速云轻量版（99 元/年每月 69GB 合计 828GB）与快狸 15 元入门月付，小明 Cloud 账面单价低出数倍，但缺少线路说明与测速支撑，仅建议当作超低预算自测或非关键备选对比对象。',
    descShort: '小明 Cloud 档案研究：5–16 元大额月付及 365 天 20 元 600GB 全年总量池口径核查，附与主流按月重置年付对比及客户端缺失风险。',
  },
  worryfree: {
    answerFirst: '无忧链接（第 17 号）拥有 7 档完整报价：入门舒心版 19 元/月 100GB、轻量 MINI 年付 79 元/年（40GB/月），以及 108 元/100GB、298 元/300GB 两档不限时套餐。',
    focusHeading: '79 元 MINI 年付 vs 108 元/298 元不限时包适用切分',
    focusBody: '若每月真实用量落在 20–40GB，79 元 MINI 年付（全年 480GB 名义额度，折合 6.58 元/月）明显优于 108 元仅 100GB 总额的不限时包；只有月耗低于 8GB、跨年度超低频留作备份的用户才适合考察不限时档。',
    pricingIntro: '七档方案涵盖 4 档月付、1 档轻量年付与 2 档不限时一次性流量包。',
    compatSummary: '原始清单仅提供价格、周期与流量，未公布线路类型、协议及通用客户端导入细节，须以面板实测为准。',
    compareParagraph: '在 79 元入门年付段位，常与二猫云 89 元小包（60GB/月）、灵猫网络 85 元小包（45GB/月）同框比较：无忧链接年付实付少 6–10 元，但每月额度比二猫云少 20GB。',
    descShort: '无忧链接七档价格解析：舒心 19 元月付、79 元 MINI 年付（40GB/月）与 108/298 元一次性包比较，明示线路客户端未知边界。',
  },
  firefly: {
    answerFirst: 'Firefly（第 18 号）收录 26 条多周期定价与 `firefly` 优惠码线索，涵盖 25 元/月 150GB、96 元/年 60GB/月及 100 元 100GB 一次性包；因其原档案并存两个候选推广代码尚未确权，本站当前主动停用外链按钮。',
    focusHeading: '双推广码未确权边界与 26 档多周期价格结构',
    focusBody: 'Firefly 原表详细展开了月付（25/45/85/150 元）、季付、半年、年付、两年与三年等多周期阶梯，以及优惠码 `firefly` 记录；但根据 V2.2 附录 A 审慎治理规定，两个原始推广代码归属澄清前不渲染对外跳转入口。',
    pricingIntro: '以下 26 条价目源自品牌清单整理，反映不同付款周期的总支出梯次。',
    compatSummary: '档案重点保留价格结构与周期折扣，未统一给出协议与 Clash/Shadowrocket 兼容列表。',
    compareParagraph: '同类 24–25 元档及 96 元百元级年付可参考闪跃（24 元月付/96 元年付）、星岛梦（96 元年付）及光速云轻量版（99 元 69GB/月）。',
    descShort: 'Firefly 品牌核查：整理 26 档多周期价表（Lite 25 元/月、96 元年付、100 元一次性）及优惠码 firefly，说明双推广代码停用保护边界。',
  },
  yuzoucloud: {
    answerFirst: '宇宙云（第 19 号）已在 V2.2 数据审计中划为历史存档品牌：仅留存早期“年付 96 元/年起”与旧优惠码 `YUZHOU553` 描述，现行在售状态与月度流量明细均未知。',
    focusHeading: '历史档案留存意义与禁止纳入现行排行原因',
    focusBody: '由于缺少可核验的现行价格表、最新入口域名与运行确认，宇宙云不进入当前价格排行榜、推荐榜或换机场备选库，亦关闭外链推广按钮，仅用于消费溯源查阅。',
    pricingIntro: '当前结构化价格表未录得现行在售套餐。',
    compatSummary: '历史资料未提供完整的当期客户端支持列表或最新订阅规则。',
    compareParagraph: '历史档案仅可参考资料字段规范，实际选型建议直接对比现行有完整价表的星岛梦（96 元/年）或光速云（99 元/年）。',
    descShort: '宇宙云历史档案存档：仅保留旧年付 96 元起及 YUZHOU553 描述，无现行在售价格与测速记录，已隔离禁用外部 CTA。',
  },
  civetnet: {
    answerFirst: '灵猫网络（第 20 号）收录 6 档结构化周期套餐（Small 25 元/月 150GB、年付 85/195/295 元三档）。依据附录 A 口径仲裁，原档案另存的“19 元旧摘要”仅作为历史差异留档，不覆盖现行详细表。',
    focusHeading: '新旧 25 元 vs 19 元价格差异说明与三档年付阶梯',
    focusBody: '灵猫网络在 V2.2 审计中属于典型的新旧价表碰撞案例：详细价格表明确起步为 Small 25 元/月（150GB）及三档年付（85/195/295 元），其中 85 元年付对应每月 45GB（折合 7.08 元/月），是百元内低预算轻度用户关注点之一。',
    pricingIntro: '6 档在库明细涵盖月付、季付与三档覆盖 45/150/300GB 月额度的年付计划。',
    compatSummary: '原始清单侧重价位与流量周期，未展开说明是否必须使用专属端或支持通用 Clash YAML 导入。',
    compareParagraph: '百元内轻度年付常对照飞猫云学生版（84 元/年 50GB）与无忧链接（79 元/年 40GB）；25 元入门月付则可与光速云极速版（25 元 168GB）比对流量余额。',
    descShort: '灵猫网络六档套餐与冲突说明：以 Small 25 元 150GB 与三档年付（85/195/295 元）为准，解释旧 19 元摘要留档处理口径。',
  },
  yifanyun: {
    answerFirst: '一翻云（第 21 号）列出 8 档清晰报价：20/35/55/95 元四档月付、98 元/年 60GB/月，以及 100/200/400 元对应 100/250/500GB 一次性不限时流量包。',
    focusHeading: '八档完整梯度：20 元入门、98 元年付与三档不限时对照',
    focusBody: '在 20 元与 35 元两档上，一翻云给出 150GB 与 350GB 较高名义配额（单位分别约 0.133 与 0.100 元/GB），95 元顶配月付对应 1.2TB；三档不限时包单价则从 1.00 元/GB 递减至 0.80 元/GB。',
    pricingIntro: '全系 8 档实付总额与流量数值均在 V2.2 清单中有据可查。',
    compatSummary: '原始档案缺少协议类型（VLESS/Trojan 等）及特定第三方软件验证表，下单前务必核对自身设备适用性。',
    compareParagraph: '可按需求分层比较：35 元 350GB 月付对照光速云流光版（34 元 268GB）；98 元年付对比星岛梦（96 元 60GB/月）与光速云（99 元 69GB/月）。',
    descShort: '一翻云八档完整价表：20–95 元月付、98 元年付 60GB/月与 100/200/400 元一次性套餐，明示协议与客户端待核实项。',
  },
  sogoyun: {
    answerFirst: 'SOGO云（第 22 号）共 9 档产品：月付 25/45/80/150 元、年付 98 元（60GB/月），并罕见细分四档一次性不限时包（120 元 120GB 至 850 元 1TB）。',
    focusHeading: '四档阶梯式不限时包定价与 25 元 150GB 主力区间',
    focusBody: 'SOGO云一次性不限时梯度覆盖小额备用至 1TB 大包：120 元 120GB（1.00 元/GB）、220 元 250GB（0.88 元/GB）、450 元 500GB（0.90 元/GB，注意其单价略高于 220 元档）、850 元 1TB（0.83 元/GB）。与同类 1TB 包相比，星岛梦（600 元）与飞猫云（680 元）起付更低。',
    pricingIntro: '完整呈现 4 档月付、1 档年付与 4 档不限时一次性总额报价。',
    compatSummary: '协议标签与第三方通用订阅（Clash/Shadowrocket）开放状况未在原始资料中列全，购前须先确认。',
    compareParagraph: '基础 25 元 150GB 可与速界、可信云对比；四档不限时包的备胎性价比可与光速云 147 元/247GB（0.595 元/GB）及星岛梦 600 元/1TB 直接换算比较。',
    descShort: 'SOGO云九档套餐拆解：基础 25 元月付、98 元年付与四档（120–850 元）不限时流量包单价梯度分析。',
  },
  kexinyun: {
    answerFirst: '可信云（第 23 号）为单档摘要型档案：资料载明 2024 年运营，提供 25 元/月 150GB 方案、IEPL、VLESS、优惠码 `kkk333`，并列明支持第三方客户端，但缺高阶套餐表与统一 AI 实测记录。',
    focusHeading: '25 元 150GB 单档条件、kkk333 优惠码及 AI 无实测声明',
    focusBody: '虽然档案提及 VLESS 与第三方客户端兼容，但具体支持的第三方客户端软件清单、优惠码 `kkk333` 实际折扣幅度以及 25 元以外的年付/大流量档位均待登录后面板核实；对于 ChatGPT、Claude 等常见 AI 工具亦明确欠缺逐项实测。',
    pricingIntro: '当前仅有 25 元 150GB 单月起步记录，未纳入多周期完整价表对比图。',
    compatSummary: '支持第三方通用订阅接入资料已标注，但尚缺官方推荐配置文件示例与协议细项参数。',
    compareParagraph: '同为 25 元 150GB 档位常与速界、SOGO云对标；若看重更大月度配额与完整年付、一次性价目表透明度，光速云极速版（25 元 168GB）提供多 18GB 额度。',
    descShort: '可信云档案与消费核查：25 元/月 150GB、IEPL/VLESS、优惠码 kkk333 及第三方支持说明，明确标注缺失全表与 AI 实测状态。',
  },
  flashleap: {
    answerFirst: '闪跃（第 24 号）收录 5 档透明周期套餐：四档月付错位定价（闪动 24 元 150GB、飞跃 44 元 300GB、瞬移 84 元 600GB、跃迁 134 元 1000GB）及年付 96 元（60GB/月），备有优惠码 `shanyue`。',
    focusHeading: '“比整数少 1–6 元”阶梯定价法与 shanyue 优惠核对',
    focusBody: '闪跃在每一档月付均比行业常见 25/45/85/140 元标价微降 1 至 6 元，其中“跃迁 134 元 1000GB”名义单位成本下探至 0.134 元/GB；年付 96 元/年（60GB/月）与星岛梦完全同价。具体 `shanyue` 优惠码是否限制首单或排除年付，需以结算页实扣为准。',
    pricingIntro: '以下 5 档月付及年付方案均为 V2.2 原始表格完整收录。',
    compatSummary: '原清单未统一载明传输协议（如 VLESS/Trojan）与 Clash/Shadowrocket 订阅导出范围，购买前须查阅后台指引。',
    compareParagraph: '入门 24 元 150GB 可对应隐形人（24 元 144GB）、光速云（25 元 168GB）；96 元年付可结合光速云 99 元（多 9GB/月）及设备支持明细评估。',
    descShort: '闪跃五档定价解析：24/44/84/134 元四档月付、96 元年付（60GB/月）与优惠码 shanyue 核验重点。',
  },
  globalcloud: {
    answerFirst: '全球云（第 25 号）共 9 档全周期报价：20–180 元四档月付、99 元/年（59GB/月）、100/360/700 元三档一次性包，另含 680 元/月 500GB 定制档，标注 Trojan 与 Shadowsocks 架构。',
    focusHeading: 'Trojan + Shadowsocks 组合定位与 99 元年付额度差',
    focusBody: '全库罕见明确标注 `Trojan / Shadowsocks` 协议而非单一 VLESS；同时需要注意其 99 元年付每月配额为 59GB（全年名义 708GB），在同等 99 元实付预算下比光速云轻量版（69GB/月，全年 828GB）每年少 120GB，选择前需权衡协议偏好与额度。',
    pricingIntro: '九档明细完整包含 4 档月付、1 档年付、3 档不限时包及 1 档定制套餐。',
    compatSummary: '标注 Trojan 与 SS 协议架构理论上常见于通用客户端生态，但是否支持第三方订阅导出仍应以面板实测为准。',
    compareParagraph: '20 元 120GB 月付同框暮光加速基础版与 U1S1 入门档；高额 100 元 700GB 与 U1S1、暮光对比时则须核实实际节点稳定性及并发限制。',
    descShort: '全球云九档价格与协议分析：20–180 元月付、99 元年付 59GB/月、三档一次性包及 Trojan/SS 架构边界说明。',
  },
  shandianshu: {
    answerFirst: '闪电鼠（第 26 号）为轻度年付摘要型品牌：资料记录 2024 年开启运营、IEPL 与 VLESS 架构、优惠码 `sd88` 及季付以上 7 折宣传，主推摘要为“年付折合约 5.6 元/月 · 60GB/月”，但缺实际年付一次性支付总额。',
    focusHeading: '缺失年付实付总额对同价集群比较的实际制约',
    focusBody: '与大佬云、云界线、榴莲云等数家同类摘要档相似，闪电鼠虽给出“折合约 5.6 元/月”宣传口径与季付以上 7 折线索，却未公开完整价目表（无法确认实际结账是否按 67.2 元、70 元或含手续费收取）。建议将优惠码 `sd88` 与实付总额一并在官方支付页截图核准。',
    pricingIntro: '原始清单仅含摘要数值、欠缺逐档实付价格明细，暂不生成结构化排榜图表。',
    compatSummary: '登记同时包含自研应用与第三方订阅能力，但未点名具体适配软件版本，配置 OpenWrt 软路由或 Clash 前须确认导出链接。',
    compareParagraph: '处于同一 5.6 元/月摘要族群，推荐先对比资料透明且明码标价的百元内年付对照品（如光速云 99 元 69GB/月、二猫云 89 元 60GB/月），确认总支出低于 80 元再决策。',
    descShort: '闪电鼠年付摘要核查：约 5.6 元/月（60GB/月）、IEPL/VLESS 与 sd88 优惠码提示，明示实付总价及详细表缺失。',
  },
  yunjiexian: {
    answerFirst: '云界线（第 27 号）同样属于约 5.6 元/月 60GB/月轻量年付摘要档（记 IEPL、VLESS、优惠码 `yjx888`）；因 V2.2 原档案同时存在两份不同推广候选代码未完成归属核验，本站当前禁用该页面注册 CTA 按钮。',
    focusHeading: '双入口候选代码隔离原则与季付以上 7 折适用校验',
    focusBody: '依据机场翻商业合规红线，凡在原始资料中出现两个候选推广码且尚未收到用户人工确权的品牌（Firefly 与云界线），均暂停启用外链跳转。消费者即便自行搜索进入官网，也应核实“约 5.6 元/月”折前/折后到底对应多少整年付款额及 `yjx888` 是否限首单。',
    pricingIntro: '因仅记录折算月价摘要而无完整在售表格，不作为客观实付排行数据源。',
    compatSummary: '资料标示兼顾自研端与第三方订阅，实际支持的客户端列表与同时在线台数未详。',
    compareParagraph: '可作为 60GB/月轻度年付标本与大佬云、星岛梦（96 元）、光速云（99 元）比对信息透明度；现阶段因无单一大额实付表及停用推广入口，不作消费引导。',
    descShort: '云界线核查与 CTA 保护说明：年付折合 5.6 元/月摘要、yjx888 优惠及双推广码未确权停用对外注册按钮公告。',
  },
  liulianyun: {
    answerFirst: '榴莲云（第 28 号）登记为 2024 年运营、IEPL 专线及“年付折合 5.6 元/月 60GB/月”方案（含优惠码 `ll88`），其最显著的技术差异点在于原始清单 **未统一标明传输协议** ，不可凭同族群品牌推断为 VLESS。',
    focusHeading: '严禁跨品牌借用协议参数与“无完整总价表”提醒',
    focusBody: '部分测评内容常把同一批 5.6 元档全部套写为 VLESS，但审计显示榴莲云原始文字只写了 IEPL 与优惠码 `ll88`（季付及以上 7 折），对底层协议究竟是 Trojan、VLESS 还是 Shadowsocks 未作披露，需注册登录后在节点订阅区查实。',
    pricingIntro: '缺少完整官方价格与实际扣款总额表，当前无法列入结构化单价排名。',
    compatSummary: '宣称同时支持自研客户端与第三方订阅，由于协议未明，高版本软件（如只配了 Sing-box 或老旧 Clash 核心）导入前需确认格式兼容性。',
    compareParagraph: '同样面对 60GB 轻量需求，若更看重确定支持 VLESS 与 Clash/Shadowrocket 完整文档的方案，建议横向对照微风网络（137 元 100GB/月）或光速云轻量版（99 元 69GB/月）。',
    descShort: '榴莲云品牌研究：约 5.6 元/月摘要、ll88 优惠提示及未标注具体传输协议与实付总价的风险边界说明。',
  },
  shenxing: {
    answerFirst: '神行加速（第 29 号）将轻度年付门槛翻倍至 **120GB/月**，摘要标称“年付折合约 14 元/月”（配优惠码 `xs0077` 与新客 7 折提及），但同样缺少一次性整年实付总额与单月月付价表。',
    focusHeading: '“折合 14 元/月”跨年总预算估算与月付缺位应对',
    focusBody: '相比同库约 5.6 元/月（60GB）群体，神行加速名义月度额度翻倍至 120GB（若按算术反推一年约在 168 元量级，但实际结算金额以官网为准）。必须防备将其误以为“可以每月只交 14 元买一个月”——目前其单月付款通道价格并未在 V2.2 资料中列明。',
    pricingIntro: '尚未录入多档结构化周期价表，所有跨月现金流须以官方实时页面结算总额为准。',
    compatSummary: '资料记载支持 IEPL 与 VLESS、涵盖自研应用与第三方客户端导入，具体端侧软件名单与在线设备限制未公开。',
    compareParagraph: '当预算来到年付百五十元至二百元、月耗 100–120GB 区间时，可同时对比微风网络清风版（137 元/年 100GB/月，明码实付），观察哪一家的总现金门槛更透明。',
    descShort: '神行加速档案分析：年付折合 14 元/月（120GB/月）、IEPL/VLESS 及 xs0077 优惠线索，辨析年付折算与月付缺位边界。',
  },
  huanqiuti: {
    answerFirst: '环球梯（第 30 号）收录 2024 年运营摘要、IEPL 与 VLESS 架构、年付折约 5.6 元/月（60GB/月）与优惠码 `HQ66`；原注册网址遵循“不带 Hash 原样保留”合规规范，结账实付总价仍须登录后核准。',
    focusHeading: 'HQ66 折扣验证与低预算 5.6 元群体同质化甄别',
    focusBody: '面对资料库内多家参数高度相近的 5.6 元轻量摘要档，消费者的核心验证动作不是反复比对文字描述，而是注册查看三项硬信息：① 一整年实际微信/支付宝/USDT 实扣总额；② `HQ66` 与“季付以上 7 折”能否叠加；③ 是否支持退换或短时试用期。',
    pricingIntro: '由于缺乏具体分档人民币实付列示，不强行编造年度一次性付款数字参与排名。',
    compatSummary: '列明自研客户端及第三方订阅入口，搭配 VLESS 协议，理论上兼容主流 Mihomo/sing-box 内核，但仍缺官方详细适配教程。',
    compareParagraph: '可按实际付款总金额透明度与光速云轻量版（99 元 69GB/月）、二猫云年付小包（89 元 60GB/月）对比，优先选用价目零歧义的服务商。',
    descShort: '环球梯品牌研判：60GB 年付折算 5.6 元/月摘要、HQ66 优惠码与无 Hash 入口保留规范，提示同质规格页选型验证要点。',
  },
  tiziyun: {
    answerFirst: '梯子云（第 31 号）摘要标注“年付折合 7.4 元/月 60GB/月”（折算一年约 88–89 元量级）、全平台自研客户端与通用订阅双支持，并提及 `60+` 节点、`2Gbps+` 与 `500Mbps` 高峰冗余及优惠码 `tiziyun`。',
    focusHeading: '冗余带宽宣传辨析与通用订阅双支持定位',
    focusBody: '档案出现的 `2Gbps+` 与 `500Mbps` 属于厂商资料节点冗余宣传口径，不等同于任意宽带用户的实测下载保证。其正面积极特征在于明确提出“全平台自研客户端 + 通用订阅”，若实际确实开放 Clash YAML 订阅且实付接近 89 元，则兼具二猫云的价格与通用端灵活性（有待核实）。',
    pricingIntro: '当前缺少完整的分档人民币报价列表，优惠码 `tiziyun` 的适用条件亦未注明。',
    compatSummary: '全平台自研与通用订阅双支持定位鲜明，显著区别于隐形人等封闭客户端架构；具体支持的第三方客户端软件需在后台下载区确认。',
    compareParagraph: '横向常对照隐形人（明确不开放通用订阅）、二猫云（89 元年付但限定制客户端）及光速云轻量版（99 元 69GB/月明确支持 Clash 与 Shadowrocket）。',
    descShort: '梯子云档案核对：年付折合 7.4 元/月 60GB/月、全平台通用订阅双支持、带宽宣传口径边界及 tiziyun 优惠码说明。',
  },
  lingdongcloud: {
    answerFirst: '灵动云（第 32 号）已按 V2.2 审计规范归入 **历史档案**（非现行推荐）：库内共留存 29 条历史价格快照（涵盖月付 20 元 100GB、年付 99 元 70GB/月、一次性包及少量缺流量条目），已停用推广注册按钮。',
    focusHeading: '29 条历史快照的归档价值与禁止参与现行对比说明',
    focusBody: '灵动云保留了较丰富的早年价目梯度记录，但因当期运行状态、域名及最新售卖条款长期未获得刷新核验，其 99 元年付（70GB/月）与 199 元/150GB 一次性包均严禁被当成当前可购产品，仅供研究行业定价变迁参考。',
    pricingIntro: '下表所列 29 条价格记录均标注为“历史记录”，部分缺少流量的条目已保持未知置空。',
    compatSummary: '历史客户端与节点运行状态已归档冻结，不构成当前设备导入建议。',
    compareParagraph: '历史档案不与现行商业推荐进行有效性横向推介；如需现行 99 元年付对比，请转向已更新在库的光速云（99 元 69GB/月）或星岛梦（96 元）。',
    descShort: '灵动云历史档案：完整留存 29 条历史多周期价格快照与缺失流量空置记录，已冻结退出实时价格榜并停用 CTA。',
  },
  wavenet: {
    answerFirst: '浪网（第 33 号）同样列为 **历史存档品牌**：库内保存 29 条历史价格行，是全站包含 **13 条缺失流量数值** 原始记录的核心出处之一（典型如入门 30 元月付原表缺失 GB 配额），已严格置空并禁用 CTA。',
    focusHeading: '“30 元月付缺流量”等 13 条 null 字段的数据治理示范',
    focusBody: '在整理原始表格时，浪网部分条目“重置周期”栏写有“每月”，但流量总额栏为空。依照机场翻 F-Facts 数据铁律，绝不将“每月”误写为 0GB 或按同行套改，所有缺口严格保留 `null`（界面输出“未知”），且整个品牌隔离在历史档案区。',
    pricingIntro: '下表展示历史档案的 29 条记录，凡标注“未知”者均表示原始表确实未给出具体流量数字。',
    compatSummary: '早年协议与客户端资料未获得当期复核，不再提供使用配置指引。',
    compareParagraph: '仅作为站内与灵动云、边缘节点同日归档的价格史料对照样本，实际购网需求请参考在库现行核验品牌。',
    descShort: '浪网历史档案研究：留存 29 条历史价格与 30 元档缺流量严格置 null 示范，不参与现行榜单并已关闭外部推广按钮。',
  },
  edgenova: {
    answerFirst: '边缘节点（第 34 号）为全库最后一家 **历史存档品牌**：保留 18 条历史价格行（含早年限时 15 元 72GB/月、25 元 120GB 月付、限时 108 元年付及旧优惠码 `TH888` 八折信息），现行状态未核验并停用对外注册。',
    focusHeading: '限时活动历史标签（15 元 / 108 元）与 TH888 存档追溯',
    focusBody: '边缘节点的 18 条历史记录完整保留了早期的“限时限量档”定价结构及 `TH888` 优惠标记；但正如 V2.2 附录 A 要求，未获得最新在线核实前，历史限时价绝不可混入 2026 年现行便宜机场榜单中误导当前消费者。',
    pricingIntro: '下表列出 18 条已归档的历史周期价目，仅供纵向查看过往价格设计演进。',
    compatSummary: '当前可用客户端、域名及售后入口未作最新测试验证，暂不评估设备兼容性。',
    compareParagraph: '只与同日归档的灵动云、浪网并置为历史史料对比组；现行寻找 15–25 元月付方案的用户请回到在库榜单对比。',
    descShort: '边缘节点历史档案：留存 18 条含限时 15 元档、108 元年付及 TH888 历史八折记录，已停用注册 CTA 仅作资料存档。',
  },
};

function yamlSafe(str) {
  return JSON.stringify(String(str || ''));
}

function escapeMdText(str) {
  return String(str || '')
    .replace(/\*\*/g, '')
    .replace(/\|/g, '｜')
    .replace(/\buser_supplied\b/g, '用户提供资料')
    .replace(/\bvendor_reported\b/g, '品牌资料记载')
    .replace(/\bhistorical\b/g, '历史记录')
    .replace(/\bnot_tested\b/g, '尚未实测')
    .replace(/\bunknown\b/g, '未知');
}

function formatFaqSection(qas) {
  if (!qas || qas.length === 0) return '';
  return qas
    .map((qa) => `### ${qa.question}\n\n${escapeMdText(qa.answer)}`)
    .join('\n\n');
}

let generatedCount = 0;

for (const b of brands) {
  if (b.commercialOrder <= 15) continue;

  const profile = brandProfiles[b.slug];
  if (!profile) {
    throw new Error(`Missing custom brandProfile for ${b.slug}`);
  }

  const seoTitle = b.titleCandidate || `${b.name}机场评测与套餐价格`;
  const h1 = b.h1Candidate || `${b.name}品牌档案、套餐价格与购买条件分析`;
  const desc = profile.descShort;

  const faqsYaml = (b.qas || [])
    .map((qa) => `  - q: ${yamlSafe(qa.question)}\n    a: ${yamlSafe(escapeMdText(qa.answer))}`)
    .join('\n');

  const statusTag = b.isHistorical ? 'historical' : 'vendor_reported';
  const categoryLabel = b.isHistorical
    ? `历史品牌档案 #${String(b.commercialOrder).padStart(2, '0')}`
    : `常规收录品牌 #${String(b.commercialOrder).padStart(2, '0')}`;

  const historicalBanner = b.isHistorical
    ? `\n::: warning 历史归档说明（不参与现行对比）\n${b.name} 当前在《推广品牌清单 V2.2》中标记为**历史记录（${b.sourceMeta.updatedAt || '2026-12-09'}）**，以下定价仅作追溯对照，已关闭对外跳转入口。\n:::\n`
    : '';

  const factsTableRows = (b.facts || [])
    .map((f) => `| \`${f.factId}\` | ${escapeMdText(f.relation)} | ${escapeMdText(f.value).replace(/https?:\/\/[^\s`]+/g, '（见核验入口栏）')} | ${escapeMdText(f.status)} |`)
    .join('\n');

  const missingPlanNotice = b.summaryPricing.planCount === 0
    ? `\n> **报价表边界提示：** 原始文档仅对 ${b.name} 给出了文字摘要（${escapeMdText(b.entryPlanSummary)}），未列明结构化多档人民币金额或流量周期，暂不接入柱状对比榜单。\n`
    : '';

  const md = `---
title: ${yamlSafe(seoTitle)}
seoTitle: ${yamlSafe(seoTitle)}
h1: ${yamlSafe(h1)}
description: ${yamlSafe(desc)}
brandName: ${yamlSafe(b.name)}
shortTitle: ${yamlSafe(b.name)}
categoryLabel: ${yamlSafe(categoryLabel)}
sourceStatus: ${statusTag}
sourceLabel: "推广品牌清单 V2.2"
schemaType: TechArticle
publishedAt: "2026-12-10"
updatedAt: "${b.sourceMeta.updatedAt || '2026-12-09'}"
${faqsYaml ? `faqs:\n${faqsYaml}` : ''}
---

# ${h1}

> **核心结论（Answer-First）：** ${profile.answerFirst}
${historicalBanner}
<AffiliateCta brand-id="${b.slug}" label="前往 ${b.name} 注册入口（含推广链接）" />

## 一、基础资料出处与事实界定 {#overview}

下表汇总自 V2.2 原件第 ${b.sourceMeta.lineRange[0]}–${b.sourceMeta.lineRange[1]} 行（档案编号 #${String(b.commercialOrder).padStart(2, '0')}），未公开参数均保持 \`未知\` 或空白状态：

| 事实编号 | 实体维度 | 资料记载值与适用范围 | 核验状态 |
|---|---|---|---|
${factsTableRows}

## 二、专题焦点：${profile.focusHeading} {#focus}

${profile.focusBody}

## 三、套餐定价与流量成本解析 {#pricing}

${profile.pricingIntro}

<PlanTable brand-id="${b.slug}" />
${missingPlanNotice}
## 四、传输架构、客户端政策与风险注意事项 {#compatibility}

- **网络与节点分布**：${escapeMdText(b.networkSummary || '原始文档未列出具体节点区域与专线标签')}。
- **客户端与订阅政策**：${profile.compatSummary}（软件支持详情见 [代理客户端知识库](/clients/)）。
- **消费限制与核查重点**：${escapeMdText(b.limitsSummary || '需于官方结账页核实退款与并发规则')}。
- **适配人群判断**：${escapeMdText(b.scenarioSummary || '对照真实预算与单月耗量谨慎评估')}。

## 五、历史记录、平台状态与证据矩阵 {#evidence}

<HistoricalPerformanceReport brand-id="${b.slug}" />

<AvailabilityMatrix brand-id="${b.slug}" />

<EvidenceCoverageReport brand-id="${b.slug}" />

## 六、同类方案比较、迁移检查与直达入口 {#registration}

${profile.compareParagraph} 若需结合当前套餐做剩余天数换算或并排对比，可前往 [对比实验室](/compare/)、[换机场前检查工具](/switch/checklist/) 或返回 [全部品牌数据库](/brands/)。

<AffiliateCta brand-id="${b.slug}" label="访问 ${b.name} 官方注册页（含推广链接）" />

<RelatedBrands brand-id="${b.slug}" />

## 七、品牌实务问答（FAQ）

${formatFaqSection(b.qas)}
`;

  const outDir = path.join('docs', 'brands', b.slug);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.md'), md, 'utf8');
  generatedCount++;
}

console.log(`已使用差异化专档更新 ${generatedCount} 个常规与历史品牌规范页（#16–#34）。`);
