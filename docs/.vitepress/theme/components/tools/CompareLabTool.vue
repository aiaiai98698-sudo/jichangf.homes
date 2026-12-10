<script setup lang="ts">
import { ref, computed } from 'vue';
import { brandsData, plansData, calcNominalPerGb, formatSourceStatusZh } from '../../utils/data';
import clientsData from '../../../../../data/clients.json';

const activeBrands = brandsData.filter((b) => !b.isHistorical);

const brandA = ref('guangsuyun');
const brandB = ref('twilight');
const brandC = ref('xingdaomeng');

const selectedSlugs = computed(() => [brandA.value, brandB.value, brandC.value].filter(Boolean));
const comparedBrands = computed(() =>
  selectedSlugs.value.map((slug) => brandsData.find((b) => b.slug === slug)).filter(Boolean) as typeof brandsData
);

// 套餐与流量计算器（严格遵守 V23.0 第 12.1 节口径）
const calcMode = ref<'monthly' | 'yearly_monthly_reset' | 'yearly_total' | 'one_time'>('monthly');
const calcPrice = ref<number | null>(25);
const calcQuotaGb = ref<number | null>(168);
const calcMonthlyNeedGb = ref<number | null>(80);

const calcResult = computed(() => {
  const p = calcPrice.value;
  const q = calcQuotaGb.value;
  const need = calcMonthlyNeedGb.value;

  if (p === null || p <= 0 || q === null || q <= 0) {
    return { valid: false, error: '请填写大于 0 的实际付款金额与名义流量额度；缺少必要参数时不输出计算值。' };
  }

  let approxMonthly: string = '不适用（一次性总量）';
  let totalQuota = q;
  let perGb: number | null = null;
  let oneTimeMonths: string | null = null;

  if (calcMode.value === 'monthly') {
    approxMonthly = `${p.toFixed(2)} 元/月（实付）`;
    totalQuota = q;
    perGb = p / totalQuota;
  } else if (calcMode.value === 'yearly_monthly_reset') {
    approxMonthly = `${(p / 12).toFixed(2)} 元/月（年付 ¥${p} ÷ 12，需一次付清）`;
    totalQuota = q * 12;
    perGb = p / totalQuota;
  } else if (calcMode.value === 'yearly_total') {
    approxMonthly = `${(p / 12).toFixed(2)} 元/月（年付 ¥${p} ÷ 12）`;
    totalQuota = q;
    perGb = p / totalQuota;
  } else if (calcMode.value === 'one_time') {
    perGb = p / q;
    if (need !== null && need > 0) {
      oneTimeMonths = `${(q / need).toFixed(1)} 个月（按您预计 ${need} GB/月估算，不构成服务期限保证）`;
    } else {
      oneTimeMonths = '需填写大于 0 的预计月用量方可估算';
    }
  }

  return {
    valid: true,
    approxMonthly,
    totalQuota,
    perGb: perGb !== null ? perGb.toFixed(3) : null,
    oneTimeMonths,
    withinBudget: need !== null && need > 0 ? (calcMode.value === 'one_time' ? '见上方预计可用月数' : (q >= need ? '名义月流量可覆盖预计用量' : '名义月流量低于预计用量')) : '未填预计月用量',
  };
});

// 客户端兼容条件速查
const selectedPlatform = ref('Windows');
const matchingClients = computed(() =>
  clientsData.filter((c) => c.platforms.includes(selectedPlatform.value))
);
</script>

<template>
  <div class="ff-compare-suite">
    <!-- 1. 多品牌横向并排对照 -->
    <section class="ff-tool-box" aria-label="多品牌并排对比工具">
      <span class="ff-badge ff-badge-purple">工具 01 · 多品牌横向对照</span>
      <h3 style="margin: 8px 0 6px;">多品牌核心参数并排比较</h3>
      <p style="margin: 0 0 14px; font-size: 13.5px; color: var(--ff-text-secondary);">
        由用户主动选择最多 3 家品牌并排查看价格摘要、线路协议、客户端政策与证据限制，不生成自动综合评分。
      </p>

      <div class="ff-select-row">
        <div>
          <label for="cmp-a">对比品牌 A</label>
          <select id="cmp-a" v-model="brandA">
            <option v-for="b in activeBrands" :key="b.slug" :value="b.slug">{{ b.name }}</option>
          </select>
        </div>
        <div>
          <label for="cmp-b">对比品牌 B</label>
          <select id="cmp-b" v-model="brandB">
            <option v-for="b in activeBrands" :key="b.slug" :value="b.slug">{{ b.name }}</option>
          </select>
        </div>
        <div>
          <label for="cmp-c">对比品牌 C</label>
          <select id="cmp-c" v-model="brandC">
            <option value="">不选第三家</option>
            <option v-for="b in activeBrands" :key="b.slug" :value="b.slug">{{ b.name }}</option>
          </select>
        </div>
      </div>

      <div style="overflow-x: auto; margin-top: 14px;">
        <table class="ff-cmp-table tabular-nums">
          <thead>
            <tr>
              <th>比较维度</th>
              <th v-for="b in comparedBrands" :key="b.slug">
                <a :href="`/brands/${b.slug}/`">{{ b.name }}</a>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>商业顺位与分类</strong></td>
              <td v-for="b in comparedBrands" :key="b.slug">#{{ String(b.commercialOrder).padStart(2, '0') }} · {{ b.tierLabel }}</td>
            </tr>
            <tr>
              <td><strong>套餐摘要</strong></td>
              <td v-for="b in comparedBrands" :key="b.slug">{{ b.entryPlanSummary }}</td>
            </tr>
            <tr>
              <td><strong>最低已知月付</strong></td>
              <td v-for="b in comparedBrands" :key="b.slug">
                {{ b.summaryPricing.minMonthlyCny !== null ? `¥${b.summaryPricing.minMonthlyCny}/月（${b.summaryPricing.minMonthlyTrafficGb ?? '?'}GB）` : '未提供独立月付表' }}
              </td>
            </tr>
            <tr>
              <td><strong>年付参考</strong></td>
              <td v-for="b in comparedBrands" :key="b.slug">
                <template v-if="b.summaryPricing.minYearlyActualCny !== null">
                  ¥{{ b.summaryPricing.minYearlyActualCny }}/年（折约 ¥{{ b.summaryPricing.yearlyApproxMonthlyCny }}/月）
                </template>
                <template v-else-if="b.summaryPricing.yearlyApproxMonthlyCny !== null">
                  折合约 ¥{{ b.summaryPricing.yearlyApproxMonthlyCny }}/月（缺实付总额）
                </template>
                <template v-else>未列年付档</template>
              </td>
            </tr>
            <tr>
              <td><strong>线路与地区资料</strong></td>
              <td v-for="b in comparedBrands" :key="b.slug">{{ b.networkSummary }}</td>
            </tr>
            <tr>
              <td><strong>客户端与订阅条件</strong></td>
              <td v-for="b in comparedBrands" :key="b.slug">{{ b.clientSummary }}</td>
            </tr>
            <tr>
              <td><strong>限制与待核实项</strong></td>
              <td v-for="b in comparedBrands" :key="b.slug">{{ b.limitsSummary || '需核对实际条款' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- 2. 套餐预算、年付折算与名义单位成本计算器 -->
    <section class="ff-tool-box" aria-label="套餐费用与流量成本计算器">
      <span class="ff-badge ff-badge-amber">工具 02 · F-Fare 成本与流量计算器</span>
      <h3 style="margin: 8px 0 6px;">年付折合月价、名义每 GB 成本与一次性可用月数计算</h3>
      <p style="margin: 0 0 14px; font-size: 13.5px; color: var(--ff-text-secondary);">
        严格区分按月重置与一次性总量口径；按月重置年付套餐的未用流量不跨月累计。缺少必要参数时拒绝输出误差结果。
      </p>

      <div class="ff-select-row">
        <div>
          <label for="calc-mode">套餐计费与重置口径</label>
          <select id="calc-mode" v-model="calcMode">
            <option value="monthly">月付套餐（每月重置）</option>
            <option value="yearly_monthly_reset">年付套餐（每月重置额度）</option>
            <option value="yearly_total">年付套餐（全年总流量池）</option>
            <option value="one_time">一次性流量包（不过期总量）</option>
          </select>
        </div>
        <div>
          <label for="calc-price">实际支付金额（CNY）</label>
          <input id="calc-price" v-model.number="calcPrice" type="number" min="0.01" step="0.1" />
        </div>
        <div>
          <label for="calc-quota">
            {{ calcMode === 'monthly' || calcMode === 'yearly_monthly_reset' ? '每月名义流量（GB）' : '总计名义流量（GB）' }}
          </label>
          <input id="calc-quota" v-model.number="calcQuotaGb" type="number" min="1" step="1" />
        </div>
        <div>
          <label for="calc-need">您的预计月使用量（GB/月）</label>
          <input id="calc-need" v-model.number="calcMonthlyNeedGb" type="number" min="1" step="1" />
        </div>
      </div>

      <div v-if="calcResult.valid" class="ff-calc-out tabular-nums">
        <div class="ff-calc-card">
          <span>折合月均支出参考</span>
          <strong>{{ calcResult.approxMonthly }}</strong>
        </div>
        <div class="ff-calc-card">
          <span>周期内明确可用名义总流量</span>
          <strong>{{ calcResult.totalQuota }} GB</strong>
        </div>
        <div class="ff-calc-card">
          <span>名义每 GB 成本</span>
          <strong>{{ calcResult.perGb }} 元 / GB</strong>
        </div>
        <div class="ff-calc-card">
          <span>{{ calcMode === 'one_time' ? '一次性预计可用月数' : '月用量匹配状态' }}</span>
          <strong>{{ calcMode === 'one_time' ? calcResult.oneTimeMonths : calcResult.withinBudget }}</strong>
        </div>
      </div>
      <div v-else class="ff-calc-err">
        {{ calcResult.error }}
      </div>
    </section>

    <!-- 3. 客户端平台兼容性速查 -->
    <section class="ff-tool-box" aria-label="客户端平台兼容性速查">
      <span class="ff-badge ff-badge-purple">工具 03 · 客户端与订阅条件速查</span>
      <h3 style="margin: 8px 0 6px;">按操作系统查询已收录通用代理客户端</h3>
      <p style="margin: 0 0 12px; font-size: 13.5px; color: var(--ff-text-secondary);">
        支持某协议或软件并不代表兼容所有机场订阅；部分品牌仅限自研客户端或特定一次性套餐订阅。
      </p>

      <div class="ff-plat-pills">
        <button
          v-for="plat in ['Windows', 'macOS', 'Android', 'iOS/iPadOS', 'Linux', 'OpenWrt']"
          :key="plat"
          type="button"
          class="ff-plat-btn"
          :class="{ 'is-active': selectedPlatform === plat }"
          @click="selectedPlatform = plat"
        >
          {{ plat }}
        </button>
      </div>

      <div style="overflow-x: auto;">
        <table class="ff-cmp-table">
          <thead>
            <tr>
              <th>客户端</th>
              <th>适用平台</th>
              <th>研究重点</th>
              <th>官方参考入口</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="c in matchingClients" :key="c.id">
              <td><strong>{{ c.name }}</strong></td>
              <td>{{ c.platforms.join(' / ') }}</td>
              <td>{{ c.focus }}</td>
              <td><a :href="c.officialUrl" target="_blank" rel="noopener noreferrer">官方项目 ↗</a></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<style scoped>
.ff-compare-suite {
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin: 20px 0;
}
.ff-tool-box {
  background: var(--ff-bg-content);
  border: 1px solid var(--ff-border-strong);
  border-radius: var(--ff-radius-lg);
  padding: 22px;
}
.ff-select-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 12px;
}
.ff-select-row label {
  display: block;
  font-size: 12px;
  font-weight: 700;
  color: var(--ff-text-secondary);
  margin-bottom: 5px;
}
.ff-select-row select, .ff-select-row input {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid var(--ff-border-strong);
  border-radius: var(--ff-radius-sm);
  background: var(--ff-bg-page);
  color: var(--ff-text-primary);
  font-size: 14px;
}
.ff-cmp-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13.5px;
}
.ff-cmp-table th, .ff-cmp-table td {
  padding: 9px 11px;
  border: 1px solid var(--ff-border-subtle);
  text-align: left;
  vertical-align: top;
}
.ff-cmp-table th {
  background: var(--ff-bg-tint);
  color: var(--ff-brand-primary);
}
.ff-calc-out {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-top: 16px;
}
@media (max-width: 820px) {
  .ff-calc-out { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 480px) {
  .ff-calc-out { grid-template-columns: 1fr; }
}
.ff-calc-card {
  background: var(--ff-bg-tint);
  border: 1px solid var(--ff-border-strong);
  border-radius: var(--ff-radius-md);
  padding: 12px 14px;
}
.ff-calc-card span {
  display: block;
  font-size: 12px;
  color: var(--ff-text-secondary);
}
.ff-calc-card strong {
  display: block;
  margin-top: 4px;
  font-size: 16px;
  color: var(--ff-brand-primary);
}
.ff-calc-err {
  margin-top: 14px;
  padding: 12px 14px;
  background: #FFF3F2;
  border: 1px solid #F08B94;
  border-radius: var(--ff-radius-sm);
  color: #8A1F28;
  font-size: 13.5px;
}
.ff-plat-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}
.ff-plat-btn {
  padding: 7px 14px;
  border-radius: 999px;
  border: 1px solid var(--ff-border-strong);
  background: var(--ff-bg-page);
  color: var(--ff-text-primary);
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
}
.ff-plat-btn.is-active {
  background: var(--ff-brand-primary);
  border-color: var(--ff-brand-primary);
  color: #FFFFFF;
}
</style>
