import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A19-F15',
  title: "Category Overflow: Top-N Aggregation into an 'Other' Bar",
  description: 'Categories that do not fit fold into "Other".',
  expectedBehavior:
    'Narrow the box: fewer bars, with the rest summed in Other.',
  code: '  data: days, resizable: true, responsive: { aggregate: { minBand: 50 } },',
  props: {
    data: days,
    resizable: true,
    responsive: { aggregate: { minBand: 50 } },
  },
});
