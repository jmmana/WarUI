import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A16-F13',
  title: 'Style callback',
  description: 'Decide each bar in code.',
  expectedBehavior: 'Even values are drawn with dots.',
  code: "  encoding: { style: (datum, { value }) => (value % 2 ? undefined : { pattern: 'dots', color: 'token:info' }), legend: true },",
  props: {
    encoding: {
      style: (datum, { value }) =>
        value % 2 ? undefined : { pattern: 'dots', color: 'token:info' },
      legend: true,
    },
  },
});
