import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A01-F08',
  title: 'Aspect ratio',
  description: 'Height follows the width within limits.',
  expectedBehavior: 'The chart keeps 3:1, between 160 and 260 px.',
  code: '  aspectRatio: 3, minHeight: 160, maxHeight: 260,',
  props: { aspectRatio: 3, minHeight: 160, maxHeight: 260 },
});
