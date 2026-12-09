import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A17-F16',
  title: 'Forced-colors (Windows High Contrast) support',
  description: 'Forced colors get system outlines, text and focus colors.',
  expectedBehavior:
    'In Windows High Contrast bars are outlined and patterns keep series apart.',
  code: "  series: twoSeries, legend: true, selectionMode: 'multiple', appearance: { autoPatterns: true },",
  props: {
    series: twoSeries,
    legend: true,
    selectionMode: 'multiple',
    appearance: { autoPatterns: true },
  },
});
