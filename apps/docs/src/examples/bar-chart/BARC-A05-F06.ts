import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A05-F06',
  title: 'Tick interval',
  description: 'Ticks every 25.',
  expectedBehavior: '0, 25, 50, 75, 100.',
  code: '  valueAxis: { tickInterval: 25 }, grid: true,',
  props: { valueAxis: { tickInterval: 25 }, grid: true },
});
