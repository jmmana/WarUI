import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A09-F10',
  title: 'Collision handling',
  description: 'The tooltip flips and shifts to stay on the chart.',
  expectedBehavior:
    'On the last bar the tooltip flips to the left; on tall bars it drops below.',
  code: "  tooltipOptions: { placement: 'right', anchorTo: 'bar-center' },",
  props: {
    tooltipOptions: { placement: 'right', anchorTo: 'bar-center' },
  },
});
