import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A01-F07',
  title: 'Responsive container sizing',
  description: 'The chart follows the width of its container.',
  expectedBehavior: 'Resize the window; set width or height to fix the size.',
  code: '  height: 220,',
  props: {
    height: 220,
  },
});
