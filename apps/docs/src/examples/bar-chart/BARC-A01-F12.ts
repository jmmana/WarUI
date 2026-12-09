import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A01-F12',
  title: 'Category gap and outer padding',
  description: 'Control the space between and around bands.',
  expectedBehavior: 'Wide gaps and a margin at both ends.',
  code: '  categoryGapRatio: 0.6, outerPaddingRatio: 0.5,',
  props: { categoryGapRatio: 0.6, outerPaddingRatio: 0.5 },
});
