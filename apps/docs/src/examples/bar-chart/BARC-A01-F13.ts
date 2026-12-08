import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A01-F13',
  title: 'Fixed and clamped bar width',
  description: 'Bars keep a pixel width.',
  expectedBehavior: 'Every bar is 18px wide.',
  code: '  barWidth: 18,',
  props: { barWidth: 18 },
});
