import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A15-F06',
  title: 'Palettes',
  description: 'Named palettes from theme tokens.',
  expectedBehavior: 'Series use the mono palette.',
  code: "  series: twoSeries, palette: 'mono', legend: true,",
  props: { series: twoSeries, palette: 'mono', legend: true },
});
