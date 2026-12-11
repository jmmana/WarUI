import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A02-F25',
  title: 'Emphasis on hover or focus',
  description: 'Hover or focus a legend item to dim the others.',
  expectedBehavior: 'Other series fade while one is emphasised.',
  code: '  // hover a legend item',
  props: {
    setup: (chart, target) => {},
  },
});
