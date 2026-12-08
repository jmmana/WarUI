import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A05-F02',
  title: 'Nice domain',
  description: 'Switch round-number domains off.',
  expectedBehavior: 'The axis stops exactly at the maximum.',
  code: '  valueAxis: { nice: false },',
  props: { valueAxis: { nice: false } },
});
