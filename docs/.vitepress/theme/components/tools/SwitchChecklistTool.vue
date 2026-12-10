<script setup lang="ts">
import { ref, computed } from 'vue';
import { brandsData, plansData, formatSourceStatusZh } from '../../utils/data';

const activeBrands = brandsData.filter((b) => !b.isHistorical);

const currentBrandName = ref('');
const currentCycle = ref<'monthly' | 'yearly' | 'one_time'>('monthly');
const remainingDays = ref<number | null>(15);
const remainingGb = ref<number | null>(40);
const monthlyUsageGb = ref<number | null>(60);
const knownClient = ref('Clash Verge Rev');
const deviceCount = ref<number | null>(2);
const targetBudgetCny = ref<number | null>(30);
const targetBrandSlug = ref('guangsuyun');

const targetBrand = computed(() => brandsData.find((b) => b.slug === targetBrandSlug.value));
const targetPlans = computed(() => plansData.filter((p) => p.brandId === targetBrandSlug.value));

const burnEstimate = computed(() => {
  if (remainingGb.value === null || remainingGb.value < 0 || monthlyUsageGb.value === null || monthlyUsageGb.value <= 0) {
    return null;
  }
  const dailyGb = monthlyUsageGb.value / 30;
  const estDaysByTraffic = Math.round(remainingGb.value / dailyGb);
  return {
    dailyGb: dailyGb.toFixed(2),
    estDaysByTraffic,
    isUrgent: remainingDays.value !== null && remainingDays.value >= 0 ? Math.min(remainingDays.value, estDaysByTraffic) <= 7 : estDaysByTraffic <= 7,
  };
});

const checklistItems = computed(() => [
  {
    id: 'refund',
    title: '1. 退款与剩余价值边界核对（禁止推定可退余额）',
    detail: '剩余流量或剩余天数不代表服务商提供按比例退款。切勿在未查看官方服务条款前，将剩余额度折算为可退现金额度。',
  },
  {
    id: 'reset',
    title: '2. 流量重置周期与新旧账期衔接',
    detail: currentCycle.value === 'one_time'
      ? '您当前为一次性总量套餐，通常无固定到期重置压力，可结合剩余流量预计消耗天数从容比价。'
      : '若原套餐仍有较多剩余有效期或月度额度，且仅发生偶发连接波动，可先排查客户端/DNS 或保留短周期备用，而非立刻重金购买年付。',
  },
  {
    id: 'client',
    title: `3. 客户端兼容核查（当前使用：${knownClient.value || '未填写'}）`,
    detail: targetBrand.value
      ? `${targetBrand.value.name} 资料记载客户端条件：${targetBrand.value.clientSummary}。支持同一协议不等于直接兼容第三方订阅，切换前请确认是否需要安装自研客户端。`
      : '请核实目标机场是否提供通用订阅或仅限专属客户端。',
  },
  {
    id: 'devices',
    title: `4. 多设备与同时在线限制（当前设备数：${deviceCount.value ?? '未填写'}）`,
    detail: '“不限设备数”不一定等同于“不限同时在线 IP/客户端数”，多终端或软路由家庭共享用户需核对服务商实际并发规则。',
  },
  {
    id: 'privacy',
    title: '5. 迁移与安全操作（不上传私人订阅 URL）',
    detail: '本检查工具完全在本地浏览器计算，不收集您的账号、密码或私人订阅地址。切换新订阅前建议在客户端保留旧配置备份并先短周期验证。',
  },
]);
</script>

<template>
  <section class="ff-tool-panel" aria-label="F-Flip 换机场前检查工具">
    <div class="ff-tool-head">
      <div>
        <span class="ff-badge ff-badge-amber">F-Flip 互动检查工具 · 本地浏览器计算</span>
        <h3 style="margin: 8px 0 4px;">换机场前消费检查与剩余流量估算</h3>
        <p style="margin: 0; font-size: 13.5px; color: var(--ff-text-secondary);">
          由您主动填写当前消费条件与待比较对象。本站不自动指定购买品牌，不推定任何品牌提供退款，亦不收集私人账号或订阅链接。
        </p>
      </div>
    </div>

    <div class="ff-tool-grid">
      <div class="ff-field">
        <label for="sw-cur-brand">当前使用品牌（选填，纯本地对照）</label>
        <input id="sw-cur-brand" v-model="currentBrandName" type="text" placeholder="例如：原月付服务 / 某品牌" />
      </div>

      <div class="ff-field">
        <label for="sw-cur-cycle">当前套餐付款周期</label>
        <select id="sw-cur-cycle" v-model="currentCycle">
          <option value="monthly">月付 / 短周期</option>
          <option value="yearly">年付 / 长周期</option>
          <option value="one_time">一次性流量包</option>
        </select>
      </div>

      <div class="ff-field">
        <label for="sw-rem-days">剩余有效期（天，一次性可留空）</label>
        <input id="sw-rem-days" v-model.number="remainingDays" type="number" min="0" max="3650" placeholder="例如 15" />
      </div>

      <div class="ff-field">
        <label for="sw-rem-gb">当前剩余流量（GB）</label>
        <input id="sw-rem-gb" v-model.number="remainingGb" type="number" min="0" max="100000" placeholder="例如 40" />
      </div>

      <div class="ff-field">
        <label for="sw-usage">预计每月使用流量（GB/月）</label>
        <input id="sw-usage" v-model.number="monthlyUsageGb" type="number" min="1" max="100000" placeholder="例如 60" />
      </div>

      <div class="ff-field">
        <label for="sw-client">已知常用客户端</label>
        <select id="sw-client" v-model="knownClient">
          <option value="Clash Verge Rev">Clash Verge Rev</option>
          <option value="Shadowrocket">Shadowrocket（小火箭）</option>
          <option value="v2rayN / v2rayNG">v2rayN / v2rayNG</option>
          <option value="FlClash / Clash Party">FlClash / Clash Party</option>
          <option value="sing-box / Hiddify / Karing">sing-box / Hiddify / Karing</option>
          <option value="OpenClash / 软路由">OpenClash / 软路由</option>
          <option value="品牌专属客户端">品牌专属客户端</option>
        </select>
      </div>

      <div class="ff-field">
        <label for="sw-devices">同时使用设备数</label>
        <input id="sw-devices" v-model.number="deviceCount" type="number" min="1" max="50" />
      </div>

      <div class="ff-field">
        <label for="sw-budget">目标月度参考预算（元/月）</label>
        <input id="sw-budget" v-model.number="targetBudgetCny" type="number" min="1" max="5000" />
      </div>

      <div class="ff-field">
        <label for="sw-target">选择要对照检查的品牌</label>
        <select id="sw-target" v-model="targetBrandSlug">
          <option v-for="b in activeBrands" :key="b.slug" :value="b.slug">
            #{{ String(b.commercialOrder).padStart(2, '0') }} {{ b.name }}（{{ b.tierLabel }}）
          </option>
        </select>
      </div>
    </div>

    <div class="ff-tool-results">
      <div class="ff-result-summary tabular-nums">
        <div class="ff-res-box">
          <div class="ff-res-label">按当前月用量估算剩余流量可用天数</div>
          <div class="ff-res-val">
            <template v-if="burnEstimate">{{ burnEstimate.estDaysByTraffic }} 天（约 {{ burnEstimate.dailyGb }} GB/天）</template>
            <template v-else>缺少有效剩余流量或正数月用量，暂不估算</template>
          </div>
        </div>

        <div class="ff-res-box">
          <div class="ff-res-label">新旧周期切换节奏提示</div>
          <div class="ff-res-val" style="font-size: 14.5px; font-weight: 600;">
            <template v-if="burnEstimate?.isUrgent">
              当前剩余周期或余量已接近临界（≤ 7 天），可提前核对目标品牌月付试错门槛与客户端兼容性。
            </template>
            <template v-else>
              若现有服务仍可正常连接且余量充足，无需仓促跨年续费；建议先做同价位比较再决策。
            </template>
          </div>
        </div>
      </div>

      <div v-if="targetBrand" class="ff-target-compare">
        <h4 style="margin: 0 0 8px;">对照对象资料摘要：{{ targetBrand.name }}</h4>
        <p style="margin: 0 0 8px; font-size: 13.5px; color: var(--ff-text-secondary);">
          <strong>入网/套餐摘要：</strong>{{ targetBrand.entryPlanSummary }}<br />
          <strong>客户端与订阅条件：</strong>{{ targetBrand.clientSummary }}<br />
          <strong>限制提醒：</strong>{{ targetBrand.limitsSummary || '核对实际结算页面条款' }}
        </p>
        <div v-if="targetPlans.length > 0" style="overflow-x: auto;">
          <table class="tabular-nums" style="width: 100%; border-collapse: collapse; font-size: 13px;">
            <thead>
              <tr>
                <th>套餐</th>
                <th>周期</th>
                <th>实际支付</th>
                <th>流量</th>
                <th>资料状态</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in targetPlans.slice(0, 6)" :key="p.planId">
                <td>{{ p.name }}</td>
                <td>{{ p.billingLabel }}</td>
                <td>¥{{ p.priceCny }}</td>
                <td>{{ p.trafficGb !== null ? `${p.trafficGb} GB` : '未知' }}</td>
                <td>{{ formatSourceStatusZh(p.saleStatus) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p style="margin: 10px 0 0; font-size: 13px;">
          <a :href="`/brands/${targetBrand.slug}/`" style="font-weight: 700;">打开 {{ targetBrand.name }} 完整档案与评测 →</a>
        </p>
      </div>

      <div class="ff-checklist-box">
        <h4 style="margin: 0 0 10px;">更换机场前必核五项清单</h4>
        <div v-for="item in checklistItems" :key="item.id" class="ff-check-item">
          <strong>{{ item.title }}</strong>
          <p>{{ item.detail }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.ff-tool-panel {
  background: var(--ff-bg-content);
  border: 1px solid var(--ff-border-strong);
  border-radius: var(--ff-radius-lg);
  padding: 24px;
  margin: 22px 0;
}
.ff-tool-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin: 18px 0;
  padding: 16px;
  background: var(--ff-bg-page);
  border-radius: var(--ff-radius-md);
  border: 1px solid var(--ff-border-subtle);
}
@media (max-width: 860px) {
  .ff-tool-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 540px) {
  .ff-tool-grid { grid-template-columns: 1fr; }
}
.ff-field label {
  display: block;
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ff-text-secondary);
  margin-bottom: 5px;
}
.ff-field input, .ff-field select {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid var(--ff-border-strong);
  border-radius: var(--ff-radius-sm);
  background: var(--ff-bg-content);
  color: var(--ff-text-primary);
  font-size: 14px;
}
.ff-result-summary {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: 12px;
  margin-bottom: 16px;
}
@media (max-width: 680px) {
  .ff-result-summary { grid-template-columns: 1fr; }
}
.ff-res-box {
  background: var(--ff-bg-tint);
  border: 1px solid var(--ff-border-strong);
  border-radius: var(--ff-radius-md);
  padding: 14px;
}
.ff-res-label {
  font-size: 12px;
  font-weight: 700;
  color: var(--ff-text-secondary);
}
.ff-res-val {
  margin-top: 5px;
  font-size: 18px;
  font-weight: 800;
  color: var(--ff-brand-primary);
}
.ff-target-compare {
  padding: 16px;
  border: 1px solid var(--ff-border-subtle);
  border-radius: var(--ff-radius-md);
  margin-bottom: 16px;
}
.ff-target-compare th, .ff-target-compare td {
  padding: 7px 10px;
  border: 1px solid var(--ff-border-subtle);
}
.ff-checklist-box {
  background: #FAF8FC;
  border: 1px solid var(--ff-border-subtle);
  border-radius: var(--ff-radius-md);
  padding: 16px;
}
.ff-check-item {
  padding: 8px 0;
  border-bottom: 1px solid var(--ff-border-subtle);
}
.ff-check-item:last-child { border-bottom: none; }
.ff-check-item strong { display: block; font-size: 14px; color: var(--ff-brand-primary); }
.ff-check-item p { margin: 4px 0 0; font-size: 13.5px; color: var(--ff-text-secondary); }
</style>
