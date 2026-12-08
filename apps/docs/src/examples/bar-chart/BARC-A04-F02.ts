import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A04-F02',
  title: 'Inner band padding',
  description: 'Space between bands.',
  expectedBehavior: 'Half of each band is empty.',
  code: '  categoryAxis: { paddingInner: 0.5 },',
  props: { categoryAxis: { paddingInner: 0.5 } },
});
