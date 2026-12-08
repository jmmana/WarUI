import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A04-F13',
  title: 'Label interval',
  description: 'Skip labels.',
  expectedBehavior: 'Every second month is labelled.',
  code: '  categoryAxis: { interval: 1 },',
  props: { categoryAxis: { interval: 1 } },
});
