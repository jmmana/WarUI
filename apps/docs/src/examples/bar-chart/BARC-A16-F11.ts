import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A16-F11',
  title: 'Top and bottom N',
  description: 'Both ends at once.',
  expectedBehavior: 'The best and the worst bar get their own color.',
  code: "  encoding: { top: { count: 1, color: 'token:success' }, bottom: { count: 1, color: 'token:danger' }, legend: true },",
  props: {
    encoding: {
      top: { count: 1, color: 'token:success' },
      bottom: { count: 1, color: 'token:danger' },
      legend: true,
    },
  },
});
