import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A19-F02',
  title: 'Height strategy',
  description: 'Aspect ratio with limits.',
  expectedBehavior: 'Resize the box: height stays between 140 and 320.',
  code: '  resizable: true, aspectRatio: 2, minHeight: 140, maxHeight: 320,',
  props: { resizable: true, aspectRatio: 2, minHeight: 140, maxHeight: 320 },
});
