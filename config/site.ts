export interface NavChildItem {
  text: string;
  link: string;
  desc?: string;
}

export interface NavGroupItem {
  text: string;
  link: string;
  desc: string;
  items: NavChildItem[];
}

export const SITE_CONFIG = {
  brandZh: '机场翻',
  brandEn: 'JichangF',
  brandFull: '机场翻 JichangF',
  domain: 'https://jichangf.homes',
  hostname: 'jichangf.homes',
  slogan: '翻开网络新一页，发现更多好选择。',
  subtitle: '机场推荐、梯子评测、套餐比较与网络生活指南。',
  concept: 'Find · Facts · Flexibility · Forward',
  positioning: '中文机场推荐与网络消费决策门户',
  primaryBrandId: 'guangsuyun',
  primaryBrandName: '光速云',
  telegramHandle: '@XXFF555333',
  telegramUrl: 'https://t.me/XXFF555333',
  watermarkText: '机场翻 JichangF · jichangf.homes',
  copyrightYear: 2026,
  // 生产上线默认开启收录（indexable: true）；仅在临时测试或预览分支通过 SITE_INDEXABLE=false 或 INDEXABLE=false 锁定
  indexable:
    typeof process !== 'undefined'
      ? process.env.SITE_INDEXABLE !== 'false' && process.env.INDEXABLE !== 'false'
      : true,
  language: 'zh-CN',
  themeTokens: {
    bgPage: '#FCFAF6',
    bgContent: '#FFFFFF',
    brandPrimary: '#433568',
    brandAccent: '#E9A36F',
    bgTint: '#F0EBF5',
    textPrimary: '#292536',
    textSecondary: '#786D8A',
    borderSubtle: '#E2DCE6',
    labBg: '#101827',
  },
} as const;

export const BREADCRUMB_LABEL_MAP: Record<string, string> = {
  recommend: '机场精选',
  ranking: '排行榜',
  pricing: '套餐研究',
  budget: '低预算套餐',
  monthly: '月付机场',
  yearly: '年付机场',
  'one-time': '不限时套餐',
  reviews: '品牌深评',
  brands: '全部品牌数据库',
  switch: '换机场与替代',
  checklist: '更换前检查工具',
  guides: '翻阅指南',
  'subscription-and-migration': '订阅与迁移',
  clients: '客户端知识库',
  windows: 'Windows',
  macos: 'macOS',
  android: 'Android',
  ios: 'iOS / iPadOS',
  'linux-openwrt': 'Linux & OpenWrt',
  network: '网络技术百科',
  diagnostics: '故障诊断',
  resources: '免费资源分享',
  ai: 'AI 工具中心',
  compare: '对比实验室',
  evidence: '事实证据与风险',
  search: '全站搜索',
  about: '关于我们',
  methodology: '研究方法论',
  'editorial-policy': '编辑原则',
  disclosure: '商业推广说明',
  privacy: '隐私政策',
  terms: '服务条款',
  disclaimer: '免责声明',
  contact: '联系方式',
  corrections: '内容纠错',
  changelog: '更新记录',
  sitemap: '网站地图',
};

export const PRIMARY_NAV: NavGroupItem[] = [
  {
    text: '机场精选',
    link: '/recommend/',
    desc: 'F-Find · 机场推荐与分类排行榜',
    items: [
      { text: '综合机场推荐', link: '/recommend/', desc: '按场景、预算与合规口径整理的精选指南' },
      { text: '机场排行榜', link: '/recommend/ranking/', desc: '商业排序与客观指标分离的多维榜单' },
      { text: '全部品牌数据库', link: '/brands/', desc: '34 家机场品牌档案检索与条件筛选' },
      { text: '光速云旗舰专档', link: '/brands/guangsuyun/', desc: '第一商业主推：7 档套餐、专线与兼容核查' },
    ],
  },
  {
    text: '套餐研究',
    link: '/pricing/',
    desc: 'F-Fare · 付款周期与流量成本研究',
    items: [
      { text: '套餐研究总览', link: '/pricing/', desc: '区分实付金额、折合月价与重置周期' },
      { text: '价格与成本排行', link: '/pricing/ranking/', desc: '月付、年付、一次性与名义每 GB 口径榜' },
      { text: '低预算与便宜机场', link: '/pricing/budget/', desc: '低价年付套餐核实边界与消费风险' },
      { text: '月付机场专题', link: '/pricing/monthly/', desc: '短周期试错与灵活退出的月付方案' },
      { text: '年付机场专题', link: '/pricing/yearly/', desc: '年付实付金额、折算月价与续费风险' },
      { text: '不限时流量套餐', link: '/pricing/one-time/', desc: '一次性总量包的计算规则与适用条件' },
    ],
  },
  {
    text: '品牌深评',
    link: '/reviews/',
    desc: 'F-Folio · 34 家原创深度评测与档案',
    items: [
      { text: '品牌评测中心', link: '/reviews/', desc: 'S/A/B 级评测架构与 15 家重点品牌研究主轴' },
      { text: '光速云深度评测', link: '/brands/guangsuyun/', desc: '2020 年运营资料、7 档套餐与历史性能报告' },
      { text: '事实证据与风险情报', link: '/evidence/', desc: '来源分级、数据冲突台账与避坑核查' },
      { text: '全部 34 家品牌页', link: '/brands/', desc: '含 15 家重点推荐、15 家常规及 4 家历史档案' },
    ],
  },
  {
    text: '换机场',
    link: '/switch/',
    desc: 'F-Flip · 品牌替代与订阅迁移中心',
    items: [
      { text: '品牌替代与平替研究', link: '/switch/', desc: '光速云 vs 暮光、极连云 vs 光年梯等横向对照' },
      { text: '换机场前检查工具', link: '/switch/checklist/', desc: '剩余流量估算、客户端兼容与防踩坑清单' },
      { text: '订阅迁移实务', link: '/guides/subscription-and-migration/', desc: '第三方客户端导入、配置切换与备份建议' },
    ],
  },
  {
    text: '翻阅指南',
    link: '/guides/',
    desc: 'F-Guide · 客户端、线路百科与故障诊断',
    items: [
      { text: '新手入门与选型指南', link: '/guides/', desc: '认识机场、线路协议与首次购买前核查' },
      { text: '代理客户端知识库', link: '/clients/', desc: '28 份主流客户端与六大平台官方入口' },
      { text: '网络线路与协议百科', link: '/network/', desc: 'IEPL、IPLC、BGP、VLESS、Trojan 与 TUN 原理解析' },
      { text: '网络故障诊断手册', link: '/diagnostics/', desc: '节点超时、订阅失败与系统代理排错顺序' },
    ],
  },
  {
    text: '资源集',
    link: '/resources/',
    desc: 'F-Free · AI 工具与合法免费资源',
    items: [
      { text: '免费资源分享中心', link: '/resources/', desc: '48 份测速、SEO、建站、设计与开源软件资源' },
      { text: 'AI 工具知识中心', link: '/ai/', desc: '45 份对话、编程、搜索、音视频与本地 AI 档案' },
      { text: '全站中文检索', link: '/search/', desc: 'Pagefind 全文索引与分类快查' },
    ],
  },
  {
    text: '对比实验室',
    link: '/compare/',
    desc: 'F-Facts · 多维比较工具与方法论',
    items: [
      { text: '交互式对比与计算器', link: '/compare/', desc: '多品牌/套餐对比、预算计算与客户端兼容查询' },
      { text: '事实证据与图表方法', link: '/evidence/', desc: '十二类图表规范、数据冲突记录与风险情报' },
      { text: '评测与研究方法论', link: '/methodology/', desc: '数据口径、来源分类与禁止行为声明' },
    ],
  },
];
