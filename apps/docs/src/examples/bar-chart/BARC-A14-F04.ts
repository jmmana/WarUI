import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A14-F04',
  title: 'Disable all animation',
  description: 'Draw the chart with no motion.',
  expectedBehavior: 'Bars appear and highlight instantly.',
  code: '  noAnimation: true,',
  props: {
    noAnimation: true,
  },
});
