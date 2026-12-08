import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A05-F12',
  title: 'Minor ticks',
  description: 'Ticks between major ones.',
  expectedBehavior: 'Four minor ticks per step.',
  code: '  valueAxis: { minorTicks: 4 }, grid: true,',
  props: { valueAxis: { minorTicks: 4 }, grid: true },
});
