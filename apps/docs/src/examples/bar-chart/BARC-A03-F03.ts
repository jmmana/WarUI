import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A03-F03',
  title: 'Object map',
  description: 'Bind a category-to-value record.',
  expectedBehavior: 'One bar per entry of the record.',
  code: "  data: { North: 42, South: 78, East: 61 }, categoryKey: 'region', valueKey: 'sales',",
  props: {
    data: { North: 42, South: 78, East: 61 },
    categoryKey: 'region',
    valueKey: 'sales',
  },
});
