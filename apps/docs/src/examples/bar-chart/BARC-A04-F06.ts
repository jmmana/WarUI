import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A04-F06',
  title: 'Category domain',
  description: 'Choose which categories show, in order.',
  expectedBehavior: 'Only Mar and Jan, in that order.',
  code: "  categories: ['Mar', 'Jan'],",
  props: { categories: ['Mar', 'Jan'] },
});
