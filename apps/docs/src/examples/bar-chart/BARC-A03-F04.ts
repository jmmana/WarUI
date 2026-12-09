import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A03-F04',
  title: 'Field accessors',
  description: 'Read fields with a dot path or a function.',
  expectedBehavior: 'Categories are upper-cased by a function.',
  code: '  categoryKey: (d) => d.month.toUpperCase(),',
  props: {
    categoryKey: (d: unknown) => (d as { month: string }).month.toUpperCase(),
  },
});
