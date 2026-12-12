import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A05-F15',
  title: 'Fade other series',
  description: 'Hover or focus a legend item.',
  expectedBehavior: 'Other series and their markers fade.',
  code: '  // hover a legend item',
  props: {
    setup: (chart, target) => {},
  },
});
