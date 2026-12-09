import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A08-F11',
  title: 'Marker shapes',
  description: 'Circle or line markers.',
  expectedBehavior: 'Round markers.',
  code: "  series: twoSeries, legend: { marker: 'circle' },",
  props: { series: twoSeries, legend: { marker: 'circle' } },
});
