import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A04-F07',
  title: 'Category axis title',
  description: 'Name the category axis.',
  expectedBehavior: 'Month is written under the axis.',
  code: "  categoryAxis: { title: 'Month' },",
  props: { categoryAxis: { title: 'Month' } },
});
