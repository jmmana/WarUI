import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A28-F24',
  title: 'Interactive playground with shareable URL state',
  description: 'encodeState and decodeState round-trip the config in the URL.',
  expectedBehavior: 'Invalid input returns undefined instead of crashing.',
  code: '  // WarBarChart.demo.encodeState(state)',
  props: {
    data: [
      { month: 'Jan', q1: 20, q2: 12 },
      { month: 'Feb', q1: 25, q2: 18 },
    ],
    categoryKey: 'month',
    valueKey: 'q1',
  },
});
