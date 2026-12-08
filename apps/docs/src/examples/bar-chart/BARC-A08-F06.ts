import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A08-F06',
  title: 'Legend labels',
  description: 'Format and truncate entries.',
  expectedBehavior: 'Upper-case labels cut with an ellipsis.',
  code: '  series: twoSeries, legend: { formatter: (l: string) => `${l} in thousands`.toUpperCase(), maxLabelWidth: 90 },',
  props: {
    series: twoSeries,
    legend: {
      formatter: (l: string) => `${l} in thousands`.toUpperCase(),
      maxLabelWidth: 90,
    },
  },
});
