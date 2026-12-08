import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A09-F26',
  title: 'Missing values in tooltips',
  description: 'Null values say so instead of looking like zero.',
  expectedBehavior: 'February costs read "no data".',
  code: "  data: [{ month: 'Jan', sales: 42, costs: 24 }, { month: 'Feb', sales: 78, costs: null }], series: twoSeries, tooltipMode: 'shared', tooltipOptions: { nullText: 'no data' },",
  props: {
    data: [
      { month: 'Jan', sales: 42, costs: 24 },
      { month: 'Feb', sales: 78, costs: null },
    ],
    series: twoSeries,
    tooltipMode: 'shared',
    tooltipOptions: { nullText: 'no data' },
  },
});
