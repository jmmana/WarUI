import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A18-F05',
  title: 'Percent',
  description: 'Percent formatting and 100% stacks.',
  expectedBehavior: 'Each stack reaches 100%.',
  code: "  layout: 'percent', series: twoSeries, locale: 'tr-TR',",
  props: { layout: 'percent', series: twoSeries, locale: 'tr-TR' },
});
