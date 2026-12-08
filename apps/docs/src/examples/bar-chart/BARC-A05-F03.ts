import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A05-F03',
  title: 'Fixed minimum and maximum',
  description: 'Pin the domain.',
  expectedBehavior: 'The axis runs from 0 to 200.',
  code: '  valueAxis: { min: 0, max: 200 },',
  props: { valueAxis: { min: 0, max: 200 } },
});
