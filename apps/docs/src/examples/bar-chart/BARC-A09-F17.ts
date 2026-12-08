import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A09-F17',
  title: 'Band highlight',
  description: 'The hovered category is shaded.',
  expectedBehavior: 'A band covers the whole category behind its bars.',
  code: "  series: twoSeries, tooltipMode: 'shared', tooltipOptions: { band: true },",
  props: {
    series: twoSeries,
    tooltipMode: 'shared',
    tooltipOptions: { band: true },
  },
});
