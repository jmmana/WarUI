import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A06-F13',
  title: 'Per-series statistics',
  description: 'Per-series statistics.',
  expectedBehavior: 'Each series gets an average in its own color.',
  code: "  series: twoSeries, legend: true, statLines: [{ type: 'mean', scope: 'series', inheritSeriesColor: true }],",
  props: {
    series: twoSeries,
    legend: true,
    statLines: [{ type: 'mean', scope: 'series', inheritSeriesColor: true }],
  },
});
