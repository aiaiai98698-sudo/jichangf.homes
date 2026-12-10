import { defineAsyncComponent } from 'vue';
import type { Theme } from 'vitepress';
import Layout from './Layout.vue';
import './styles/tokens.css';
import './styles/folio-flow.css';

import BrandMonogram from './components/BrandMonogram.vue';
import AffiliateCta from './components/AffiliateCta.vue';
import GuangsuyunFixedPlans from './components/GuangsuyunFixedPlans.vue';
import BrandCard from './components/BrandCard.vue';
import HomeFolio from './components/HomeFolio.vue';

// 路由级与重型交互/图表组件采用异步拆包，减小首页及公共主题 JS 体积同时保留 SSR 静态 HTML
const PlanTable = defineAsyncComponent(() => import('./components/PlanTable.vue'));
const BrandDirectory = defineAsyncComponent(() => import('./components/BrandDirectory.vue'));
const RelatedBrands = defineAsyncComponent(() => import('./components/RelatedBrands.vue'));

const ReportFrame = defineAsyncComponent(() => import('./components/charts/ReportFrame.vue'));
const HistoricalPerformanceReport = defineAsyncComponent(() => import('./components/charts/HistoricalPerformanceReport.vue'));
const AvailabilityMatrix = defineAsyncComponent(() => import('./components/charts/AvailabilityMatrix.vue'));
const NetworkPathDiagram = defineAsyncComponent(() => import('./components/charts/NetworkPathDiagram.vue'));
const PricingComparisonChart = defineAsyncComponent(() => import('./components/charts/PricingComparisonChart.vue'));
const EvidenceCoverageReport = defineAsyncComponent(() => import('./components/charts/EvidenceCoverageReport.vue'));

const SwitchChecklistTool = defineAsyncComponent(() => import('./components/tools/SwitchChecklistTool.vue'));
const CompareLabTool = defineAsyncComponent(() => import('./components/tools/CompareLabTool.vue'));
const CatalogExplorer = defineAsyncComponent(() => import('./components/tools/CatalogExplorer.vue'));
const PagefindSearch = defineAsyncComponent(() => import('./components/tools/PagefindSearch.vue'));

export default {
  Layout,
  enhanceApp({ app }) {
    app.component('BrandMonogram', BrandMonogram);
    app.component('AffiliateCta', AffiliateCta);
    app.component('GuangsuyunFixedPlans', GuangsuyunFixedPlans);
    app.component('PlanTable', PlanTable);
    app.component('BrandCard', BrandCard);
    app.component('BrandDirectory', BrandDirectory);
    app.component('RelatedBrands', RelatedBrands);
    app.component('HomeFolio', HomeFolio);
    app.component('ReportFrame', ReportFrame);
    app.component('HistoricalPerformanceReport', HistoricalPerformanceReport);
    app.component('AvailabilityMatrix', AvailabilityMatrix);
    app.component('NetworkPathDiagram', NetworkPathDiagram);
    app.component('PricingComparisonChart', PricingComparisonChart);
    app.component('EvidenceCoverageReport', EvidenceCoverageReport);
    app.component('SwitchChecklistTool', SwitchChecklistTool);
    app.component('CompareLabTool', CompareLabTool);
    app.component('CatalogExplorer', CatalogExplorer);
    app.component('PagefindSearch', PagefindSearch);
  },
} satisfies Theme;
