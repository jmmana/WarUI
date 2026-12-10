import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A03-F24',
  title: 'Composable transform pipeline',
  description:
    'Steps run in array order: keep sales under 90, then the top three.',
  expectedBehavior:
    'Reordering the steps changes the result; getProcessedData({ stage }) shows each stage.',
  code: "  transforms: [{ type: 'filter', field: 'sales', op: 'lt', value: 90 }, { type: 'topN', n: 3, field: 'sales' }],",
  props: {
    experimental: true,
    data: [
      { month: 'Jan', sales: 42 },
      { month: 'Feb', sales: 78 },
      { month: 'Mar', sales: 61 },
      { month: 'Apr', sales: 93 },
      { month: 'May', sales: 55 },
    ],
    transforms: [
      { type: 'filter', field: 'sales', op: 'lt', value: 90 },
      { type: 'topN', n: 3, field: 'sales' },
    ],
  },
});
