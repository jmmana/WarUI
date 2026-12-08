import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A08-F26',
  title: 'RTL and forced colors',
  description: 'A mirrored legend that stays readable in forced colors.',
  expectedBehavior:
    'Entries run right to left; arrows follow the visual direction.',
  code: "  series: twoSeries, textDirection: 'rtl', legend: { title: 'المفتاح' }, style: { direction: 'rtl' },",
  props: {
    series: twoSeries,
    textDirection: 'rtl',
    legend: { title: 'المفتاح' },
    style: { direction: 'rtl' },
  },
});
