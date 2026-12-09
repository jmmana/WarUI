import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A06-F11',
  title: 'Median and percentiles',
  description: 'Median and percentiles.',
  expectedBehavior: 'Median and P90 lines describe the spread.',
  code: "  statLines: [{ type: 'median' }, { type: 'percentile', p: 90, interpolation: 'linear' }],",
  props: {
    statLines: [
      { type: 'median' },
      { type: 'percentile', p: 90, interpolation: 'linear' },
    ],
  },
});
