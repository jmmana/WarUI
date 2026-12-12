import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A28-F23',
  title: 'Source code synced with live controls',
  description: 'generateCode omits default-valued props.',
  expectedBehavior: 'Code updates when a knob changes and defaults disappear.',
  code: "  // WarBarChart.demo.generateCode('react', values)",
  props: {
    data: [
      { month: 'Jan', q1: 20, q2: 12 },
      { month: 'Feb', q1: 25, q2: 18 },
    ],
    categoryKey: 'month',
    valueKey: 'q1',
  },
});
