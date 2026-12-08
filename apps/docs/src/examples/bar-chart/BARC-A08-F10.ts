import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A08-F10',
  title: 'Legend follows the plot',
  description: 'The entry of the hovered series is underlined.',
  expectedBehavior:
    'Hover a bar: its legend entry turns bold; hover an entry: its bars stand out.',
  code: '  series: twoSeries, legend: { linkPlotHover: true },',
  props: {
    series: twoSeries,
    legend: { linkPlotHover: true },
  },
});
