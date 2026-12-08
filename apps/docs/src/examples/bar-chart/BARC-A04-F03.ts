import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A04-F03',
  title: 'Outer padding',
  description: 'Room at the ends of the axis.',
  expectedBehavior: 'One empty band at both ends.',
  code: '  categoryAxis: { paddingOuter: 1 },',
  props: { categoryAxis: { paddingOuter: 1 } },
});
