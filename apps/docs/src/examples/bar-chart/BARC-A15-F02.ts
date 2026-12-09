import { barChartExample, chartTokens } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A15-F02',
  title: 'Token overrides',
  description: 'Override tokens on the host.',
  expectedBehavior: 'Custom fill and background.',
  code: '  style: chartTokens,',
  props: { style: chartTokens },
});
