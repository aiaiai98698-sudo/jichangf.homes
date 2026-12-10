#!/usr/bin/env node
/**
 * 只读解析八份核心知识资料，生成结构化 data/*.json 与审计统计。
 * 绝不修改源档案，绝不在仓库文件内硬编码本机绝对路径。
 * 使用方式：
 *   node scripts/ingest-sources.mjs --source-dir "<源目录路径>"
 *   或设置环境变量 JICHANGF_SOURCE_DIR
 */
import fs from 'node:fs';
import path from 'node:path';

function parseArgs() {
  const args = process.argv.slice(2);
  let sourceDir = process.env.JICHANGF_SOURCE_DIR || '';
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--source-dir' && args[i + 1]) {
      sourceDir = args[i + 1];
      i++;
    }
  }
  if (!sourceDir) {
    console.error('错误：请通过 --source-dir <路径> 或环境变量 JICHANGF_SOURCE_DIR 指定知识资料目录。');
    process.exit(1);
  }
  return path.resolve(sourceDir);
}

function findSourceFile(dir, matchers) {
  const files = fs.readdirSync(dir);
  for (const matcher of matchers) {
    const found = files.find((f) => f.endsWith('.txt') && matcher(f));
    if (found) return { filename: found, fullPath: path.join(dir, found) };
  }
  throw new Error(`在目录中未找到匹配的知识资料文件: ${matchers.map((m) => m.toString()).join(', ')}`);
}

function stripMdCode(str) {
  return str.replace(/`/g, '').trim();
}

function parseGB(raw) {
  if (!raw) return null;
  const cleaned = raw.trim();
  if (!cleaned || cleaned === '每月' || cleaned === '—' || cleaned === '-') return null;
  const m = cleaned.match(/(\d+(?:\.\d+)?)\s*(TB|GB|G|MB|M)/i);
  if (!m) return null;
  const num = parseFloat(m[1]);
  const unit = m[2].toUpperCase();
  if (unit === 'TB') return Math.round(num * 1024 * 100) / 100;
  if (unit === 'MB' || unit === 'M') return Math.round((num / 1024) * 1000) / 1000;
  return num;
}

function normalizeBillingCycle(raw) {
  const s = (raw || '').trim();
  if (s.includes('月付')) return 'monthly';
  if (s.includes('季付')) return 'quarterly';
  if (s.includes('半年')) return 'semi_annual';
  if (s.includes('两年')) return 'biennial';
  if (s.includes('三年')) return 'triennial';
  if (s.includes('年付') || s.includes('365')) return 'yearly';
  if (s.includes('一次性') || s.includes('永久') || s.includes('不限时')) return 'one_time';
  if (s.includes('免费')) return 'free';
  return 'unknown';
}

function normalizeBillingLabel(cycle) {
  const map = {
    monthly: '月付',
    quarterly: '季付',
    semi_annual: '半年付',
    yearly: '年付',
    biennial: '两年付',
    triennial: '三年付',
    one_time: '一次性',
    free: '免费档',
    unknown: '未知周期',
  };
  return map[cycle] || '未知周期';
}

function normalizeResetCycle(raw, billingCycle) {
  const s = (raw || '').trim();
  if (s.includes('每月')) return 'monthly_reset';
  if (s.includes('一次性') || s.includes('不过期') || billingCycle === 'one_time') return 'one_time_total';
  if (s.includes('全年') || s.includes('365天总量') || s.includes('年总')) return 'annual_total';
  if (s.includes('每日') || s.includes('每天')) return 'daily_reset';
  return 'unknown';
}

function parseBrands(brandsText, guangsuyunText) {
  const lines = brandsText.split(/\r?\n/);
  const sectionMatches = [];
  const headerRegex = /^## (\d{2})｜(.+?) · (第一主推|重点商业推荐|其他收录)\s*$/;
  lines.forEach((line, idx) => {
    const m = line.match(headerRegex);
    if (m) {
      sectionMatches.push({
        order: parseInt(m[1], 10),
        name: m[2].trim(),
        tierLabel: m[3].trim(),
        startLine: idx,
      });
    }
  });

  // Appendix A starts after brand 34
  const appendixIdx = lines.findIndex((l) => l.startsWith('## 附录 A｜'));
  const brands = [];
  const plans = [];
  const affiliateLinks = [];
  const qaList = [];
  const factsEvidence = [];
  let rawPriceRowCount = 0;

  // Historical brand slugs per Appendix A
  const historicalSlugs = new Set(['yuzoucloud', 'lingdongcloud', 'wavenet', 'edgenova']);
  // Dual candidate code conflicts per Appendix A
  const conflictEntrySlugs = new Set(['firefly', 'yunjiexian']);

  for (let i = 0; i < sectionMatches.length; i++) {
    const cur = sectionMatches[i];
    const endLine = i + 1 < sectionMatches.length ? sectionMatches[i + 1].startLine : appendixIdx;
    const blockLines = lines.slice(cur.startLine, endLine);
    const block = blockLines.join('\n');

    const slugMatch = block.match(/\*\*实体 ID：\*\*\s*`([^`]+)`/);
    const slug = slugMatch ? slugMatch[1].trim() : `brand-${cur.order}`;
    const isHistorical = historicalSlugs.has(slug) || block.includes('档案状态：historical');
    const isPrimary = cur.order === 1;
    const isCommercialFeatured = cur.order <= 15;

    // Extract subsections A..H
    const extractSub = (prefix) => {
      const re = new RegExp(`^### ${prefix}\\..*$`, 'm');
      const m = block.match(re);
      if (!m) return '';
      const start = m.index + m[0].length;
      const rest = block.slice(start);
      const next = rest.search(/^### [A-H]\.|^---\s*$/m);
      return (next === -1 ? rest : rest.slice(0, next)).trim();
    };

    const secA = extractSub('A');
    const secB = extractSub('B');
    const secC = extractSub('C');
    const secD = extractSub('D');
    const secE = extractSub('E');
    const secF = extractSub('F');
    const secG = extractSub('G');
    const secH = extractSub('H');

    const getFieldA = (label) => {
      const m = secA.match(new RegExp(`\\*\\*${label}：\\*\\*\\s*(.+)`));
      return m ? m[1].trim() : '';
    };

    const titleCandidate = getFieldA('Title 候选').replace(/｜\{\{SITE_NAME\}\}/g, '').trim();
    const h1Candidate = getFieldA('H1 候选').trim();
    const descCandidate = getFieldA('Meta Description 候选').trim();
    const infoIncrement = getFieldA('信息增量').trim();
    const searchIntent = getFieldA('核心搜索意图').trim();

    // Parse Section C GEO facts table
    const factRows = [];
    for (const row of secC.split('\n')) {
      const cols = row.split('|').map((c) => c.trim());
      if (cols.length >= 5 && cols[1].startsWith('`') && !cols[1].includes('事实 ID')) {
        const factId = stripMdCode(cols[1]);
        const relation = cols[2];
        const value = cols[3];
        const status = cols[4];
        factRows.push({ factId, relation, value, status });
        factsEvidence.push({
          factId,
          entityId: slug,
          entityType: 'brand',
          relation,
          value,
          status,
          sourceRef: `推广机场品牌清单 V2.2 第${cur.startLine + 1}-${endLine}行`,
        });
      }
    }

    // Parse Section D 24 candidate keywords
    const candidateKeywords = [];
    for (const row of secD.split('\n')) {
      const cols = row.split('|').map((c) => c.trim());
      if (cols.length >= 4 && cols[1] && !cols[1].includes('搜索意图') && !cols[1].startsWith('---')) {
        const intent = cols[1];
        const kws = cols[2].split(/[、,，]/).map((k) => k.trim()).filter(Boolean);
        const target = stripMdCode(cols[3]);
        for (const kw of kws) {
          candidateKeywords.push({ keyword: kw, intent, targetSection: target });
        }
      }
    }

    // Parse Section F AEO QAs
    const qaMatches = [...secF.matchAll(/\*\*Q(\d+)\.\s*([^\n*]+)\*\*\s*\n+([^\n][\s\S]*?)(?=\n+\*\*Q\d+\.|\n*$)/g)];
    const brandQas = qaMatches.map((m) => {
      const q = m[2].trim();
      const a = m[3].replace(/\s+/g, ' ').trim();
      const qaObj = {
        questionId: `${slug}-q${m[1]}`,
        entityId: slug,
        entityType: 'brand',
        category: '品牌档案',
        question: q,
        answer: a,
        canonicalUrl: `/brands/${slug}/`,
        sourceRef: `推广机场品牌清单 V2.2`,
      };
      qaList.push(qaObj);
      return qaObj;
    });

    // Extract affiliate URLs & handle Kuaili / conflicts / historical
    const entryFact = factRows.find((f) => f.factId.endsWith('-entry'));
    const rawUrls = [...(entryFact?.value || '').matchAll(/https?:\/\/[^\s`"'<>\)]+/g)].map((m) => m[0]);
    let primaryUrl = rawUrls[0] || null;
    let linkStatus = 'active_unverified';
    let linkNote = '原文保留；有效性及归属未核验';

    if (slug === 'kuaili') {
      primaryUrl = 'https://work.kuailicloud.cc/#/?code=AiqyM8oG';
      linkStatus = 'active_corrected';
      linkNote = '已按 V2.2 附录 A 修正双 HTTPS 错链；原错链仅保留于内部审计';
    } else if (isHistorical) {
      linkStatus = 'historical_disabled';
      linkNote = '历史档案，运营状态未确认，不展示推广注册按钮';
    } else if (conflictEntrySlugs.has(slug)) {
      linkStatus = 'conflict_disabled';
      linkNote = '原始档案存在多个候选推广代码且未确权，暂不启用按钮';
    } else if (!primaryUrl) {
      linkStatus = 'missing_disabled';
      linkNote = '原始档案未提供有效注册链接';
    }

    affiliateLinks.push({
      brandId: slug,
      brandName: cur.name,
      commercialOrder: cur.order,
      activeUrl: (linkStatus === 'active_unverified' || linkStatus === 'active_corrected') ? primaryUrl : null,
      rawUrls,
      status: linkStatus,
      note: linkNote,
      disclosure: '含推广链接，通过链接注册可能为本站带来佣金。',
    });

    // Extract Section H metadata & tables
    const operatingMatch = block.match(/(\d{4})年运营/);
    const operatingSince = operatingMatch ? operatingMatch[1] : null;
    const couponMatch = secH.match(/优惠码[：:]\s*`?([^`\n|）)；;]+)/);
    const coupon = couponMatch ? couponMatch[1].replace(/\*\*/g, '').replace(/（.*?）/g, '').trim() : null;

    // Extract H price table rows containing ¥
    const hLines = secH.split('\n');
    const brandPlans = [];
    let inPriceTable = false;
    let inSpeedTable = false;
    const speedRows = [];
    let speedNote = '';

    for (let li = 0; li < hLines.length; li++) {
      const line = hLines[li];
      if (/^#{3,4}\s*套餐价格/.test(line)) {
        inPriceTable = true;
        inSpeedTable = false;
        continue;
      }
      if (/^#{3,4}\s*(?:历史测速资料|测速)/.test(line) || line.includes('测速（')) {
        inPriceTable = false;
        inSpeedTable = true;
        speedNote = line.replace(/^#+\s*/, '').trim();
        continue;
      }
      if (/^#{3,4}\s*/.test(line) && !line.includes('套餐价格') && !line.includes('测速')) {
        inPriceTable = false;
        inSpeedTable = false;
      }

      if (line.trim().startsWith('|') && line.includes('¥')) {
        rawPriceRowCount++;
        const cols = line.split('|').map((c) => c.trim()).slice(1, -1);
        // Expected 5 cols: 套餐名称 | 计费方式 | 价格（CNY） | 流量 | 流量周期
        const planName = cols[0] || '';
        const billingRaw = cols[1] || '';
        const priceRaw = cols[2] || '';
        let trafficRaw = cols[3] || '';
        let resetRaw = cols[4] || '';

        // Fix known 浪网 malformed 4-column rows where traffic column is missing and '每月' shifted into col 3
        if (cols.length === 4 || trafficRaw === '每月') {
          if (trafficRaw === '每月') {
            resetRaw = '每月';
            trafficRaw = '';
          }
        }

        const priceMatch = priceRaw.match(/¥\s*(\d+(?:\.\d+)?)/);
        const priceCny = priceMatch ? parseFloat(priceMatch[1]) : null;
        const billingCycle = normalizeBillingCycle(billingRaw);
        const trafficGb = parseGB(trafficRaw);
        const resetCycle = normalizeResetCycle(resetRaw, billingCycle);
        const isLimitedOffer = /限量|限时|节假日/.test(planName) || /限量|限时/.test(billingRaw);

        const planId = `${slug}-plan-${brandPlans.length + 1}`;
        const planObj = {
          planId,
          brandId: slug,
          brandName: cur.name,
          name: planName,
          billingCycle,
          billingLabel: normalizeBillingLabel(billingCycle),
          priceCny,
          currency: 'CNY',
          trafficGb,
          trafficRaw: trafficRaw || null,
          resetCycle,
          resetLabel: resetRaw || (resetCycle === 'one_time_total' ? '一次性总流量' : '未知'),
          isLimitedOffer,
          isHistorical,
          saleStatus: isHistorical ? 'historical' : (isLimitedOffer ? 'limited_or_event' : 'vendor_reported'),
          sourceRef: `推广机场品牌清单 V2.2 · ${cur.name}`,
          notes: trafficGb === null ? '原始价格行缺少明确流量数值，保持未知不补零' : null,
        };
        brandPlans.push(planObj);
        plans.push(planObj);
      } else if (inSpeedTable && line.trim().startsWith('|') && !line.includes('地区') && !line.includes('---')) {
        const cols = line.split('|').map((c) => c.trim()).slice(1, -1);
        if (cols.length >= 3 && /\d+ms/.test(cols[1])) {
          const latM = cols[1].match(/(\d+(?:\.\d+)?)\s*ms/);
          const dlM = cols[2].match(/(\d+(?:\.\d+)?)\s*Mbps/i);
          speedRows.push({
            region: cols[0],
            latencyMs: latM ? parseFloat(latM[1]) : null,
            downloadMbps: dlM ? parseFloat(dlM[1]) : null,
          });
        }
      }
    }

    // Extract entry summary spec for brands without full price table (e.g. 大佬云/极连云/速界/光年梯/闪电鼠...)
    const entryFactValue = factRows.find((f) => f.factId.endsWith('-plans'))?.value || '';
    const networkValue = factRows.find((f) => f.factId.endsWith('-network'))?.value || '';
    const clientValue = factRows.find((f) => f.factId.endsWith('-client'))?.value || '';
    const scenarioValue = factRows.find((f) => f.factId.endsWith('-scenario'))?.value || '';
    const compareValue = factRows.find((f) => f.factId.endsWith('-compare'))?.value || '';
    const limitsValue = factRows.find((f) => f.factId.endsWith('-limits'))?.value || '';
    const availabilityValue = factRows.find((f) => f.factId.endsWith('-availability'))?.value || '';

    // Parse AI / Streaming from Section H (anchored to bullet lines)
    const aiSupports = [];
    const aiSupportMatch = secH.match(/^\s*-\s*支持[：:]\s*([^\n]+)/m);
    const aiCondMatch = secH.match(/^\s*-\s*视节点而定[：:]\s*([^\n]+)/m);
    if (aiSupportMatch && !aiSupportMatch[1].includes('未提供')) {
      aiSupportMatch[1].split(/[、,，/]/).forEach((s) => {
        const t = s.replace(/\*\*/g, '').trim();
        if (t && !t.includes('未提供')) aiSupports.push({ service: t, status: 'vendor_reported_supported' });
      });
    }
    if (aiCondMatch && !aiCondMatch[1].includes('未提供')) {
      aiCondMatch[1].split(/[、,，/]/).forEach((s) => {
        const t = s.replace(/\*\*/g, '').trim();
        if (t && !t.includes('未提供')) aiSupports.push({ service: t, status: 'vendor_reported_conditional' });
      });
    }

    // Parse entry-level prices if no full table exists so comparison/budget tools know exact known constraints
    let summaryMonthlyPrice = null;
    let summaryMonthlyTrafficGb = null;
    let summaryYearlyApproxMonthly = null;
    let summaryYearlyTrafficGb = null;

    const monthlyP = brandPlans.filter((p) => p.billingCycle === 'monthly' && p.priceCny !== null);
    if (monthlyP.length > 0) {
      const minMonthly = [...monthlyP].sort((a, b) => a.priceCny - b.priceCny)[0];
      summaryMonthlyPrice = minMonthly.priceCny;
      summaryMonthlyTrafficGb = minMonthly.trafficGb;
    } else {
      const mm = (entryFactValue + ' ' + secH).match(/(\d+(?:\.\d+)?)元\/月[^0-9]*(\d+(?:\.\d+)?)\s*GB/);
      if (mm) {
        summaryMonthlyPrice = parseFloat(mm[1]);
        summaryMonthlyTrafficGb = parseFloat(mm[2]);
      }
    }

    const yearlyP = brandPlans.filter((p) => p.billingCycle === 'yearly' && p.priceCny !== null);
    if (yearlyP.length > 0) {
      const minYearly = [...yearlyP].sort((a, b) => a.priceCny - b.priceCny)[0];
      summaryYearlyApproxMonthly = Math.round((minYearly.priceCny / 12) * 100) / 100;
      summaryYearlyTrafficGb = minYearly.trafficGb;
    } else {
      const ym = (entryFactValue + ' ' + secH).match(/年付约?\s*(\d+(?:\.\d+)?)元\/月\s*(\d+(?:\.\d+)?)\s*GB/);
      if (ym) {
        summaryYearlyApproxMonthly = parseFloat(ym[1]);
        summaryYearlyTrafficGb = parseFloat(ym[2]);
      }
    }

    // Compute evidence coverage counts cleanly
    const applicableFields = [
      brandPlans.length > 0,
      Boolean(operatingSince),
      Boolean(networkValue && !networkValue.includes('未提供')),
      Boolean(clientValue && !clientValue.includes('未明确') && !clientValue.includes('缺失')),
      aiSupports.length > 0,
      speedRows.length > 0,
      linkStatus === 'active_unverified' || linkStatus === 'active_corrected',
    ];
    const providedCount = applicableFields.filter(Boolean).length;

    brands.push({
      id: slug,
      slug,
      commercialOrder: cur.order,
      name: cur.name,
      tier: isPrimary ? 'primary' : (isCommercialFeatured ? 'featured' : (isHistorical ? 'historical' : 'standard')),
      tierLabel: isHistorical ? '历史档案' : cur.tierLabel,
      isPrimary,
      isCommercialFeatured,
      isHistorical,
      operatingSince,
      coupon: coupon && !coupon.includes('未提供') ? coupon : null,
      titleCandidate,
      h1Candidate,
      descCandidate,
      answerFirstIntro: secB,
      searchIntent,
      infoIncrement,
      entryPlanSummary: entryFactValue,
      networkSummary: networkValue,
      clientSummary: clientValue,
      scenarioSummary: scenarioValue,
      compareTargetsRaw: compareValue,
      limitsSummary: limitsValue,
      availabilitySummary: availabilityValue,
      summaryPricing: {
        minMonthlyCny: summaryMonthlyPrice,
        minMonthlyTrafficGb: summaryMonthlyTrafficGb,
        minYearlyActualCny: yearlyP.length > 0 ? Math.min(...yearlyP.map((p) => p.priceCny)) : null,
        yearlyApproxMonthlyCny: summaryYearlyApproxMonthly,
        yearlyTrafficGb: summaryYearlyTrafficGb,
        hasOneTimePlan: brandPlans.some((p) => p.billingCycle === 'one_time'),
        planCount: brandPlans.length,
      },
      historicalSpeed: speedRows.length > 0 ? {
        observedAt: '2026-10-19',
        isPeakHour: false,
        source: 'vendor_reported_historical',
        note: speedNote || '历史文字记录，无原始截图及完整测试环境，非本站独立实测',
        rows: speedRows,
      } : null,
      aiStreamingNotes: aiSupports,
      affiliateStatus: linkStatus,
      affiliateUrl: (linkStatus === 'active_unverified' || linkStatus === 'active_corrected') ? primaryUrl : null,
      affiliateNote: linkNote,
      candidateKeywords,
      qas: brandQas,
      facts: factRows,
      evidenceCoverage: {
        denominator: applicableFields.length,
        documentedCount: providedCount,
        independentMeasuredCount: 0,
        statusLabel: isHistorical ? '历史留档' : '资料已录入（未独立实测）',
      },
      sourceMeta: {
        file: '推广机场品牌清单_SEO_GEO_AEO全品牌增强版_V2.2.txt',
        lineRange: [cur.startLine + 1, endLine],
        updatedAt: '2026-12-09',
      },
    });
  }

  // Merge special Guangsuyun details from 主推光速云品牌信息.txt
  const gsy = brands.find((b) => b.slug === 'guangsuyun');
  if (gsy && guangsuyunText) {
    gsy.specialDetails = {
      paymentMethods: ['支付宝', '微信', 'USDT'],
      discountRules: {
        noDiscountPlans: ['轻量版（99元/年）', '致敬斯诺克147永久套餐（147元/次）'],
        multiCyclePlans: '极速版及定制版资料记录：半年 9 折 / 年付 8 折 / 两年 75 折 / 三年 7 折（具体结算以官方下单页为准）',
        newUserCode: 'AMM',
      },
      nodeBreakdown: [
        { region: '香港', count: 20 },
        { region: '日本', count: 10 },
        { region: '新加坡', count: 10 },
        { region: '美国', count: 10 },
        { region: '台湾', count: 5 },
        { region: '马来西亚', count: 2 },
        { region: '英国 / 法国 / 德国 / 土耳其 / 泰国 / 巴西等', count: null },
      ],
      fixedHomePlans: [
        {
          planId: 'guangsuyun-plan-1',
          name: '极速版',
          billingCycle: 'monthly',
          billingLabel: '月付',
          priceText: '25元/月',
          trafficText: '168GB/月',
          note: '全球 IPLC / 全节点×1 / 不限设备 / 最高 2.5Gbps 标称',
        },
        {
          planId: 'guangsuyun-plan-3',
          name: '量子版',
          billingCycle: 'monthly',
          billingLabel: '月付',
          priceText: '68元/月',
          trafficText: '568GB/月',
          note: '月付大流量档位 / 第三方订阅与自研客户端资料',
        },
        {
          planId: 'guangsuyun-plan-6',
          name: '轻量版',
          billingCycle: 'yearly',
          billingLabel: '年付',
          priceText: '99元/年',
          trafficText: '69GB/月',
          note: '折合 8.25 元/月（实际年付 99 元），不参与折扣活动',
        },
        {
          planId: 'guangsuyun-plan-7',
          name: '致敬斯诺克147永久套餐',
          billingCycle: 'one_time',
          billingLabel: '一次性',
          priceText: '147元',
          trafficText: '247GB 总流量',
          note: '一次性总量（非无限流量或品牌永久运营保证），不打折',
        },
      ],
    };
  }

  // Parse Appendix A conflicts
  const appStart = lines.findIndex((l) => l.startsWith('## 附录 A｜'));
  const appEnd = lines.findIndex((l) => l.startsWith('## 附录 B｜'));
  const conflicts = [];
  if (appStart !== -1 && appEnd !== -1) {
    for (const line of lines.slice(appStart, appEnd)) {
      if (line.trim().startsWith('|') && !line.includes('项目') && !line.includes('---')) {
        const cols = line.split('|').map((c) => c.trim()).slice(1, -1);
        if (cols.length >= 2) {
          conflicts.push({ item: cols[0], resolution: cols[1] });
        }
      }
    }
  }

  return {
    brands,
    plans,
    affiliateLinks,
    qaList,
    factsEvidence,
    conflicts,
    rawPriceRowCount,
    rawKeywordCount: brands.reduce((s, b) => s + b.candidateKeywords.length, 0),
  };
}

function parseClients(clientsText) {
  const blocks = clientsText.split(/^={20,}\r?\n(?=04\.\d{2}｜)/m).slice(1);
  const clients = [];
  const qaList = [];
  let rawKeywordCount = 0;

  for (const rawBlock of blocks) {
    const lines = rawBlock.split(/\r?\n/);
    const titleMatch = lines[0].match(/^04\.(\d{2})｜(.+?)\s*$/);
    if (!titleMatch) continue;
    const index = parseInt(titleMatch[1], 10);
    const name = titleMatch[2].trim();
    const block = lines.join('\n');

    const getField = (label) => {
      const m = block.match(new RegExp(`^${label}[：:]\\s*(.+)$`, 'm'));
      return m ? m[1].trim() : '';
    };

    const id = getField('客户端ID');
    const aliases = getField('名称/别名');
    const platformsRaw = getField('平台范围');
    const officialUrl = getField('官方项目/产品入口');
    const checkNote = getField('资料检查');
    const facts = getField('功能事实与更新');
    const focus = getField('独立研究方向');
    const intro = getField('Answer-First介绍');
    const seoTitle = getField('SEO Title');
    const h1 = getField('H1');
    const metaDesc = getField('Meta Description');
    const canonical = getField('建议Canonical路径').replace(/（.*?）/g, '').trim();
    const kwRaw = getField('搜索关键词（12组候选）');
    const keywords = kwRaw.split(/[；;]/).map((k) => k.trim()).filter(Boolean);
    rawKeywordCount += keywords.length;
    const geoRelations = getField('GEO实体关系');

    const platforms = [];
    if (/Windows/i.test(platformsRaw)) platforms.push('Windows');
    if (/macOS|Mac/i.test(platformsRaw)) platforms.push('macOS');
    if (/Android/i.test(platformsRaw)) platforms.push('Android');
    if (/iOS|iPadOS/i.test(platformsRaw)) platforms.push('iOS/iPadOS');
    if (/Linux/i.test(platformsRaw)) platforms.push('Linux');
    if (/OpenWrt|ImmortalWrt/i.test(platformsRaw)) platforms.push('OpenWrt');

    const qas = [];
    const qaMatches = [...block.matchAll(/AEO问答[一二三\d]+[：:]\s*([^\n]+)\n答[：:]\s*([^\n]+)/g)];
    for (let qi = 0; qi < qaMatches.length; qi++) {
      const q = qaMatches[qi][1].trim();
      const a = qaMatches[qi][2].trim();
      const obj = {
        questionId: `${id}-q${qi + 1}`,
        entityId: id,
        entityType: 'client',
        category: '代理客户端',
        question: q,
        answer: a,
        canonicalUrl: '/clients/',
        sourceRef: '通用机场代理客户端大全 V2.0',
      };
      qas.push(obj);
      qaList.push(obj);
    }

    // Extract core & protocol hints conservatively (explicitly documented only)
    const cores = [];
    if (/Mihomo|ClashMeta|Clash\.Meta/i.test(block)) cores.push('Mihomo');
    if (/Xray/i.test(block)) cores.push('Xray-core');
    if (/sing-box/i.test(block)) cores.push('sing-box');
    if (/自研|原生/i.test(facts)) cores.push('专用内核');

    clients.push({
      id,
      index,
      name,
      aliases,
      platforms,
      platformsRaw,
      officialUrl,
      checkNote,
      facts,
      focus,
      intro,
      seoTitle,
      h1,
      metaDesc,
      canonical,
      cores,
      keywords,
      geoRelations,
      qas,
    });
  }

  return { clients, qaList, rawKeywordCount };
}

function parseAiTools(aiText) {
  const blocks = aiText.split(/^={5}\s*AI-\d{3}｜/m).slice(1);
  const tools = [];
  const qaList = [];
  let rawKeywordCount = 0;

  // Map shared entity IDs for cross-library deduplication with Free Resources
  const sharedEntityMap = {
    'ai-chatgpt': 'entity-chatgpt',
    'ai-claude': 'entity-claude',
    'ai-gemini': 'entity-gemini',
    'ai-perplexity': 'entity-perplexity',
    'ai-ollama': 'entity-ollama',
    'ai-lm-studio': 'entity-lm-studio',
  };

  for (const rawBlock of blocks) {
    const lines = rawBlock.split(/\r?\n/);
    const nameMatch = lines[0].match(/^(.+?)\s*={5}/);
    if (!nameMatch) continue;
    const name = nameMatch[1].trim();
    const block = lines.join('\n');

    const getField = (label) => {
      const m = block.match(new RegExp(`^${label}[：:]\\s*(.+)$`, 'm'));
      return m ? m[1].trim() : '';
    };

    const category = getField('分类');
    const id = getField('实体ID');
    const provider = getField('提供方');
    const officialUrl = getField('入口');
    const status = getField('状态');
    const sources = getField('来源').split(';').map((s) => s.trim()).filter(Boolean);
    const seoTitle = getField('Title');
    const h1 = getField('H1');
    const desc = getField('Description');
    const kwRaw = getField('关键词候选（12组）');
    const keywords = kwRaw.split(/[、,，；;]/).map((k) => k.trim()).filter(Boolean);
    rawKeywordCount += keywords.length;

    const introMatch = block.match(/B｜Answer-First原创介绍\n([^\n]+)/);
    const intro = introMatch ? introMatch[1].trim() : desc;
    const task = getField('主要研究任务');
    const limits = getField('实际限制');
    const factStatus = getField('事实状态');

    const qas = [];
    const qaMatches = [...block.matchAll(/Q(\d+)[：:]\s*([^\n]+)\nA[：:]\s*([^\n]+)/g)];
    for (const m of qaMatches) {
      const obj = {
        questionId: `${id}-q${m[1]}`,
        entityId: id,
        entityType: 'ai_tool',
        category: 'AI 工具',
        question: m[2].trim(),
        answer: m[3].trim(),
        canonicalUrl: '/ai/',
        sourceRef: '通用AI工具大全 V1.0',
      };
      qas.push(obj);
      qaList.push(obj);
    }

    tools.push({
      id,
      canonicalEntityId: sharedEntityMap[id] || id,
      name,
      category,
      provider,
      officialUrl,
      status,
      sources,
      seoTitle,
      h1,
      desc,
      intro,
      task,
      limits,
      factStatus,
      keywords,
      qas,
      isHistorical: /历史档案/.test(block),
    });
  }

  return { tools, qaList, rawKeywordCount };
}

function parseFreeResources(resText) {
  const blocks = resText.split(/^### (FR-\d{3})｜/m).slice(1);
  const resources = [];
  const qaList = [];
  let rawKeywordCount = 0;

  const sharedEntityMap = {
    'chatgpt-free': 'entity-chatgpt',
    'claude-free': 'entity-claude',
    'gemini-free': 'entity-gemini',
    'perplexity-free': 'entity-perplexity',
    'ollama': 'entity-ollama',
    'lm-studio': 'entity-lm-studio',
  };

  for (let i = 0; i < blocks.length; i += 2) {
    const code = blocks[i].trim();
    const rawBlock = blocks[i + 1] || '';
    const lines = rawBlock.split(/\r?\n/);
    const name = lines[0].trim();
    const block = lines.join('\n');

    const metaLine = lines.find((l) => l.startsWith('资源ID：')) || '';
    const idMatch = metaLine.match(/资源ID：([^；;]+)/);
    const provMatch = metaLine.match(/提供方：([^；;]+)/);
    const catMatch = metaLine.match(/所属分类：([^；;]+)/);
    const platMatch = metaLine.match(/访问平台：([^。]+)/);

    const id = idMatch ? idMatch[1].trim() : code.toLowerCase();
    const provider = provMatch ? provMatch[1].trim() : '';
    const category = catMatch ? catMatch[1].trim() : '';
    const platform = platMatch ? platMatch[1].trim() : '';

    const getField = (label) => {
      const m = block.match(new RegExp(`^${label}[：:]\\s*(.+)$`, 'm'));
      return m ? m[1].trim() : '';
    };

    const officialUrl = getField('官方入口');
    const freeType = getField('免费类型');
    const intro = getField('Answer-First介绍');
    const limits = getField('使用条件与限制');
    const kwRaw = getField('SEO候选词（不代表实际搜索量）');
    const keywords = kwRaw.split(/[；;]/).map((k) => k.trim()).filter(Boolean);
    rawKeywordCount += keywords.length;

    const qas = [];
    const qaMatches = [...block.matchAll(/AEO Q(\d+)[：:]\s*([^\n]+)\nA\d+[：:]\s*([^\n]+)/g)];
    for (const m of qaMatches) {
      const obj = {
        questionId: `fr-${id}-q${m[1]}`,
        entityId: id,
        entityType: 'free_resource',
        category: '免费资源',
        question: m[2].trim(),
        answer: m[3].trim(),
        canonicalUrl: sharedEntityMap[id] ? '/ai/' : '/resources/',
        sourceRef: '通用免费资源分享大全 V1.0',
      };
      qas.push(obj);
      qaList.push(obj);
    }

    resources.push({
      id,
      code,
      canonicalEntityId: sharedEntityMap[id] || id,
      linkedAiToolId: sharedEntityMap[id] ? `ai-${id.replace('-free', '')}` : null,
      name,
      provider,
      category,
      platform,
      officialUrl,
      freeType,
      intro,
      limits,
      keywords,
      qas,
    });
  }

  return { resources, qaList, rawKeywordCount };
}

function buildSwitchResearch(brands) {
  return {
    generatedAt: '2026-12-10',
    comparisons: [
      {
        id: 'guangsuyun-vs-twilight',
        title: '光速云 vs 暮光加速：主力多周期套餐与不限时结构对照',
        leftBrandId: 'guangsuyun',
        rightBrandId: 'twilight',
        focus: '同属月付 20–25 元起步档，重点比较两家在年付实际支付、不限时流量包总额与客户端兼容资料的差异。',
        dimensions: ['入门月付价格与流量', '年付实际支付与折算月价', '不限时一次性包总额度', '线路资料与第三方订阅披露情况'],
      },
      {
        id: 'jilianyun-vs-guangnianti',
        title: '极连云 vs 光年梯：同为 18 元月付档的流量额度与披露差异',
        leftBrandId: 'jilianyun',
        rightBrandId: 'guangnianti',
        focus: '两者均定位 18 元月付入门且标注 IEPL，分别对应 100GB 与 110GB 月流量，需核实完整套餐表与客户端政策。',
        dimensions: ['18 元档名义流量额度', '名义每 GB 成本（0.180 vs 0.164 元/GB）', '优惠码与折扣信息完整度', '第三方客户端支持条件'],
      },
      {
        id: 'budget-yearly-group',
        title: '低预算年付折算约 5.6 元/月群体横向核查（大佬云等六品牌）',
        leftBrandId: 'dalaoyun',
        rightBrandId: 'shandianshu',
        focus: '大佬云、闪电鼠、云界线、榴莲云、环球梯、神行加速均仅提供年付约 5.6 元/月 60GB/月摘要而缺少完整实付表格，切换前务必核实实际结算总额。',
        dimensions: ['实际年付总额缺失风险', '季付及以上 7 折条件核对', '自研客户端与第三方订阅入口'],
      },
    ],
    decisionQuestions: [
      '什么时候应该重新比较并更换机场，而不是盲目续费？',
      '原套餐剩余流量较多时，是否值得立即切换新套餐？',
      '年付套餐与月付套餐在资金占用与运营风险上有何本质区别？',
      '“不限时 / 永久流量”是否意味着服务永不过期？',
      '专属客户端与 Clash / Shadowrocket 通用订阅如何影响迁移成本？',
      '单次节点超时或官网打不开，能否直接等同于品牌停止运营？',
    ],
  };
}

function main() {
  const sourceDir = parseArgs();
  const fBrands = findSourceFile(sourceDir, [(f) => f.includes('推广机场品牌清单')]);
  const fGsy = findSourceFile(sourceDir, [(f) => f.includes('主推光速云品牌信息')]);
  const fClients = findSourceFile(sourceDir, [(f) => f.includes('通用机场代理客户端大全')]);
  const fAi = findSourceFile(sourceDir, [(f) => f.includes('通用AI工具大全')]);
  const fFree = findSourceFile(sourceDir, [(f) => f.includes('通用免费资源分享大全')]);
  const fMatrix = findSourceFile(sourceDir, [(f) => f.includes('内容矩阵')]);
  const fChart = findSourceFile(sourceDir, [(f) => f.includes('机场品牌图表样式')]);
  const fSupp = findSourceFile(sourceDir, [(f) => f.includes('融合补充指令')]);

  const brandsText = fs.readFileSync(fBrands.fullPath, 'utf8');
  const gsyText = fs.readFileSync(fGsy.fullPath, 'utf8');
  const clientsText = fs.readFileSync(fClients.fullPath, 'utf8');
  const aiText = fs.readFileSync(fAi.fullPath, 'utf8');
  const freeText = fs.readFileSync(fFree.fullPath, 'utf8');

  const brandData = parseBrands(brandsText, gsyText);
  const clientData = parseClients(clientsText);
  const aiData = parseAiTools(aiText);
  const freeData = parseFreeResources(freeText);
  const switchData = buildSwitchResearch(brandData.brands);

  // Deduplicate QA bank by normalized question text while retaining source list
  const allRawQas = [...brandData.qaList, ...clientData.qaList, ...aiData.qaList, ...freeData.qaList];
  const qaMap = new Map();
  for (const qa of allRawQas) {
    const norm = qa.question.replace(/[？?！!。.\s]+/g, '').toLowerCase();
    if (!qaMap.has(norm)) {
      qaMap.set(norm, { ...qa, duplicateCount: 1 });
    } else {
      qaMap.get(norm).duplicateCount++;
    }
  }
  const deduplicatedQas = Array.from(qaMap.values());

  // Cross-library deduplicated entity count (brands + clients + ai + free - shared overlaps)
  const sharedCount = freeData.resources.filter((r) => r.linkedAiToolId).length;
  const uniqueEntityCount =
    brandData.brands.length + clientData.clients.length + aiData.tools.length + freeData.resources.length - sharedCount;

  const sourceRegistry = {
    auditedAt: '2026-12-10',
    sourceFiles: [
      { id: 'src-brands-v22', filename: fBrands.filename, role: '品牌母档案 V2.2', readOnly: true },
      { id: 'src-gsy', filename: fGsy.filename, role: '第一主推光速云专档', readOnly: true },
      { id: 'src-clients-v20', filename: fClients.filename, role: '代理客户端知识库 V2.0', readOnly: true },
      { id: 'src-ai-v10', filename: fAi.filename, role: 'AI工具知识库 V1.0', readOnly: true },
      { id: 'src-free-v10', filename: fFree.filename, role: '免费资源知识库 V1.0', readOnly: true },
      { id: 'src-matrix', filename: fMatrix.filename, role: '内容矩阵 V2.0 规范', readOnly: true },
      { id: 'src-charts', filename: fChart.filename, role: '图表样式 V2.0 规范', readOnly: true },
      { id: 'src-supp', filename: fSupp.filename, role: '旧融合补充规范（供追溯）', readOnly: true },
    ],
    statistics: {
      brandsTotal: brandData.brands.length,
      commercialRecommendedCount: brandData.brands.filter((b) => b.isCommercialFeatured).length,
      standardOtherCount: brandData.brands.filter((b) => !b.isCommercialFeatured && !b.isHistorical).length,
      historicalBrandsCount: brandData.brands.filter((b) => b.isHistorical).length,
      rawPriceRowCount: brandData.rawPriceRowCount,
      normalizedPlansCount: brandData.plans.length,
      activeVerifiedOnSaleCount: 0,
      vendorReportedPlanCount: brandData.plans.filter((p) => !p.isHistorical).length,
      historicalPlanCount: brandData.plans.filter((p) => p.isHistorical).length,
      clientsCount: clientData.clients.length,
      aiToolsCount: aiData.tools.length,
      freeResourcesCount: freeData.resources.length,
      crossLibrarySharedEntities: sharedCount,
      totalRawArchives: brandData.clientsCount ?? (clientData.clients.length + aiData.tools.length + freeData.resources.length + brandData.brands.length),
      uniqueEntitiesTotal: uniqueEntityCount,
      rawKeywordsTotal: brandData.rawKeywordCount + clientData.rawKeywordCount + aiData.rawKeywordCount + freeData.rawKeywordCount,
      rawQasTotal: allRawQas.length,
      deduplicatedQasTotal: deduplicatedQas.length,
    },
  };
  sourceRegistry.statistics.totalRawArchives =
    brandData.brands.length + clientData.clients.length + aiData.tools.length + freeData.resources.length;

  const priceHistory = {
    auditedAt: '2026-12-10',
    note: '依据 V2.2 与 V23.0 口径：仅记录资料中实际出现的时间快照与版本差异；未记录期间不做线性插值或虚拟趋势。',
    snapshots: [
      {
        brandId: 'guangsuyun',
        brandName: '光速云',
        observedDate: '2026-12-09',
        source: 'vendor_reported',
        records: [
          { plan: '极速版', cycle: '月付', priceCny: 25, quota: '168GB/月' },
          { plan: '轻量版', cycle: '年付', priceCny: 99, quota: '69GB/月' },
          { plan: '致敬斯诺克147永久套餐', cycle: '一次性', priceCny: 147, quota: '247GB总量' },
        ],
      },
      {
        brandId: 'breezenet',
        brandName: '微风网络',
        observedDate: '2026-12-09',
        source: 'conflict_archive',
        records: [
          { plan: '清风版（详细表优先）', cycle: '年付', priceCny: 137, quota: '100GB/月' },
          { plan: '月付入门（详细表优先）', cycle: '月付', priceCny: 27, quota: '200GB/月' },
        ],
        historyNote: '附录 A 记录：详细表 137元/年、27元/月 优先，旧摘要留档。',
      },
      {
        brandId: 'civetnet',
        brandName: '灵猫网络',
        observedDate: '2026-12-09',
        source: 'conflict_archive',
        records: [
          { plan: '详细月付入门', cycle: '月付', priceCny: 25, quota: '150GB/月' },
        ],
        historyNote: '附录 A 记录：旧摘要 19 元与详细表 25 元/150GB 冲突，旧摘要保留为历史。',
      },
    ],
  };

  const outDir = path.resolve('data');
  fs.mkdirSync(outDir, { recursive: true });

  const writeJson = (name, obj) => {
    fs.writeFileSync(path.join(outDir, name), JSON.stringify(obj, null, 2) + '\n', 'utf8');
  };

  writeJson('brands.json', brandData.brands);
  writeJson('plans.json', brandData.plans);
  writeJson('price-history.json', priceHistory);
  writeJson('affiliate-links.json', brandData.affiliateLinks);
  writeJson('clients.json', clientData.clients);
  writeJson('ai-tools.json', aiData.tools);
  writeJson('free-resources.json', freeData.resources);
  writeJson('qa-bank.json', deduplicatedQas);
  writeJson('facts-evidence.json', brandData.factsEvidence);
  writeJson('data-conflicts.json', brandData.conflicts);
  writeJson('source-registry.json', sourceRegistry);
  writeJson('switch-research.json', switchData);

  console.log('资料抽取完成，核心统计：');
  console.log(JSON.stringify(sourceRegistry.statistics, null, 2));
}

main();
