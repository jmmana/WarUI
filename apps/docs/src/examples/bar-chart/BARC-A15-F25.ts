import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A15-F25',
  title: 'Contrast-Aware Data Label Colors',
  description: 'Inside labels pick a readable color for each bar.',
  expectedBehavior:
    'Every label reaches 4.5:1 where one of the two token colors allows it.',
  code: "  series: twoSeries, showValues: true, dataLabels: { position: 'center', minContrastRatio: 4.5 },",
  props: {
    series: twoSeries,
    showValues: true,
    dataLabels: { position: 'center', minContrastRatio: 4.5 },
  },
});
