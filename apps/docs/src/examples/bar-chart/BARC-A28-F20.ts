import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A28-F20',
  title: 'Performance budget test specification',
  description:
    'Render metrics are compared with the budget for the dataset size.',
  expectedBehavior: 'Node count scales linearly with the bar count.',
  code: '  // chart.getRenderMetrics()',
  props: {
    data: [
      { month: 'Jan', q1: 20, q2: 12 },
      { month: 'Feb', q1: 25, q2: 18 },
    ],
    categoryKey: 'month',
    valueKey: 'q1',
  },
});
