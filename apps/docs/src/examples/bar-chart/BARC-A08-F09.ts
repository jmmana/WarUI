import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A08-F09',
  title: 'Hover to highlight',
  description: 'Hover an entry to dim the rest.',
  expectedBehavior: 'Other series fade.',
  code: '  series: twoSeries, legend: { highlightOnHover: true },',
  props: { series: twoSeries, legend: { highlightOnHover: true } },
});
