import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A05-F09',
  title: 'Axis title and position',
  description: 'Title on the far side.',
  expectedBehavior: 'Revenue axis sits on the right.',
  code: "  valueAxis: { title: 'Revenue', position: 'end' },",
  props: { valueAxis: { title: 'Revenue', position: 'end' } },
});
