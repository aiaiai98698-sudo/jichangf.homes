<script setup lang="ts">
import ReportFrame from './ReportFrame.vue';

withDefaults(defineProps<{
  title?: string;
  mode?: 'generic' | 'iepl_vs_direct';
}>(), {
  title: '常见代理链路与中转原理示意（非任何单一品牌实际拓扑）',
  mode: 'generic',
});
</script>

<template>
  <ReportFrame
    :title="title"
    brand-name="网络技术百科"
    report-type="03 线路与拓扑原理示意"
    source-label="技术原理示意 · 非实际探测拓扑"
    observed-at="2026-12-10"
    limitations="本图仅用于解释直连、BGP 中转与 IEPL/IPLC 专线的概念路径差异，不代表任何具体机场的物理城市、运营商或实时路由。"
  >
    <div class="ff-lab-subpanel" style="overflow-x: auto;">
      <svg
        width="760"
        height="220"
        viewBox="0 0 760 220"
        fill="none"
        role="img"
        aria-label="直连、BGP中转与专线技术原理示意图"
        style="width: 100%; height: auto; display: block; min-width: 520px;"
      >
        <!-- Grid lines -->
        <line x1="20" y1="78" x2="740" y2="78" stroke="#29374B" stroke-dasharray="4 4"/>
        <line x1="20" y1="152" x2="740" y2="152" stroke="#29374B" stroke-dasharray="4 4"/>

        <!-- Row 1: 直连模式 -->
        <text x="20" y="34" fill="#B3C0D1" font-size="12" font-weight="600">路径 A · 普通公网直连（易受国际出口拥塞波动影响）</text>
        <rect x="20" y="44" width="130" height="36" rx="8" fill="#1E2B40" stroke="#334155"/>
        <text x="85" y="66" text-anchor="middle" fill="#F1F5F9" font-size="12.5" font-weight="600">用户设备 / 客户端</text>
        <path d="M150 62H310" stroke="#8CA9D6" stroke-width="2" stroke-dasharray="5 4"/>
        <rect x="310" y="44" width="180" height="36" rx="8" fill="#1E2B40" stroke="#334155"/>
        <text x="400" y="66" text-anchor="middle" fill="#F1F5F9" font-size="12.5" font-weight="600">普通国际公网传输</text>
        <path d="M490 62H610" stroke="#8CA9D6" stroke-width="2" stroke-dasharray="5 4"/>
        <rect x="610" y="44" width="130" height="36" rx="8" fill="#1E2B40" stroke="#334155"/>
        <text x="675" y="66" text-anchor="middle" fill="#F1F5F9" font-size="12.5" font-weight="600">目标服务 / 网站</text>

        <!-- Row 2: 中转/BGP/专线概念 -->
        <text x="20" y="106" fill="#E9A36F" font-size="12" font-weight="600">路径 B · 国内入口中转 / 资料标称专线链路（实际路径取决于服务商部署）</text>
        <rect x="20" y="116" width="125" height="40" rx="8" fill="#1E2B40" stroke="#E9A36F"/>
        <text x="82" y="140" text-anchor="middle" fill="#F1F5F9" font-size="12.5" font-weight="600">客户端（规则/TUN）</text>
        <path d="M145 136H195" stroke="#E9A36F" stroke-width="2.2"/>
        <rect x="195" y="116" width="150" height="40" rx="8" fill="#1E2B40" stroke="#8CA9D6"/>
        <text x="270" y="140" text-anchor="middle" fill="#F1F5F9" font-size="12.5" font-weight="600">国内入口 / BGP 调度</text>
        <path d="M345 136H405" stroke="#54C6A0" stroke-width="2.6"/>
        <rect x="405" y="116" width="155" height="40" rx="8" fill="#172235" stroke="#54C6A0"/>
        <text x="482" y="140" text-anchor="middle" fill="#54C6A0" font-size="12.5" font-weight="700">中转 / IEPL / IPLC 通道</text>
        <path d="M560 136H610" stroke="#E9A36F" stroke-width="2.2"/>
        <rect x="610" y="116" width="130" height="40" rx="8" fill="#1E2B40" stroke="#334155"/>
        <text x="675" y="140" text-anchor="middle" fill="#F1F5F9" font-size="12.5" font-weight="600">境外落地与目标应用</text>

        <!-- Legend -->
        <line x1="20" y1="194" x2="54" y2="194" stroke="#8CA9D6" stroke-width="2" stroke-dasharray="5 4"/>
        <text x="62" y="198" fill="#B3C0D1" font-size="11.5">虚线：普通公网传输</text>
        <line x1="210" y1="194" x2="244" y2="194" stroke="#54C6A0" stroke-width="2.6"/>
        <text x="252" y="198" fill="#B3C0D1" font-size="11.5">实线：加密隧道与资料标注的专线/中转段</text>
      </svg>
    </div>
  </ReportFrame>
</template>
