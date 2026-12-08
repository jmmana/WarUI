import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A05-F08',
  title: 'Prefix and suffix',
  description: 'Wrap tick labels with units.',
  expectedBehavior: 'Ticks read $0k, $20k and so on.',
  code: "  valueAxis: { prefix: '$', suffix: 'k' },",
  props: { valueAxis: { prefix: '$', suffix: 'k' } },
});
