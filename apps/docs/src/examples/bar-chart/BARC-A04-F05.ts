import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A04-F05',
  title: 'Reversed categories',
  description: 'Categories run backwards.',
  expectedBehavior: 'April comes first.',
  code: '  categoryAxis: { reverse: true },',
  props: { categoryAxis: { reverse: true } },
});
