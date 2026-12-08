import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A09-F09',
  title: 'Anchored tooltip',
  description: 'The tooltip sits on a chosen side of the bar.',
  expectedBehavior: 'Tooltips open to the right of the bar end.',
  code: "  tooltipOptions: { placement: 'right', anchorTo: 'bar-end' },",
  props: {
    tooltipOptions: { placement: 'right', anchorTo: 'bar-end' },
  },
});
