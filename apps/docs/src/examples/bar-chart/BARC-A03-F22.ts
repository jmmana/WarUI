import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A03-F22',
  title: 'Pivot and unpivot transforms',
  description:
    'Long records become one row per quarter with a series per product.',
  expectedBehavior: 'Quarters on the axis, one bar per product in each.',
  code: "  transforms: [{ type: 'pivot', rowField: 'q', columnField: 'product', valueField: 'n' }], series: [{ key: 'A' }, { key: 'B' }], categoryKey: 'q',",
  props: {
    experimental: true,
    data: [
      { q: 'Q1', product: 'A', n: 10 },
      { q: 'Q1', product: 'B', n: 20 },
      { q: 'Q2', product: 'A', n: 30 },
      { q: 'Q2', product: 'B', n: 25 },
    ],
    categoryKey: 'q',
    series: [{ key: 'A' }, { key: 'B' }],
    transforms: [
      { type: 'pivot', rowField: 'q', columnField: 'product', valueField: 'n' },
    ],
  },
});
