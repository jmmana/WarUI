import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A28-F21',
  title: 'Type contract tests and public API report',
  description:
    'The API report lists props with type, default and since-version.',
  expectedBehavior: 'Breaking changes are classified automatically.',
  code: '  // WarBarChart.stability',
  props: {
    data: [
      { month: 'Jan', q1: 20, q2: 12 },
      { month: 'Feb', q1: 25, q2: 18 },
    ],
    categoryKey: 'month',
    valueKey: 'q1',
  },
});
