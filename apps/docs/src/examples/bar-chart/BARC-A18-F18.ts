import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A18-F18',
  title: 'Bidirectional text',
  description: 'Mixed scripts keep their order.',
  expectedBehavior: 'The mixed labels read correctly.',
  code: "  data: [{ month: 'مبيعات 2026 (Q1)', sales: 40 }, { month: 'Q2 מכירות', sales: 70 }],",
  props: {
    data: [
      { month: 'مبيعات 2026 (Q1)', sales: 40 },
      { month: 'Q2 מכירות', sales: 70 },
    ],
  },
});
