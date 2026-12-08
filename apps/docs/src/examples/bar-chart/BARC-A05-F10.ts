import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A05-F10',
  title: 'Reversed value axis',
  description: 'Zero at the top.',
  expectedBehavior: 'Bars hang downwards.',
  code: '  valueAxis: { reverse: true },',
  props: { valueAxis: { reverse: true } },
});
