import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A09-F22',
  title: 'Accessible tooltip',
  description: 'The content is linked and announced.',
  expectedBehavior:
    'The focused bar is described by the tooltip and the text is read out.',
  code: "  series: twoSeries, tooltipMode: 'shared', tooltipOptions: { announce: true },",
  props: {
    series: twoSeries,
    tooltipMode: 'shared',
    tooltipOptions: { announce: true },
  },
});
