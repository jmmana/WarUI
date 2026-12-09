import { barChartExample, months } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A03-F15',
  title: 'Async Data Source (Promise and Async Function)',
  description: 'Load data from a promise.',
  expectedBehavior: 'The chart fills when the request resolves.',
  code: "  data: [{ month: 'Loading', sales: 1 }],\n  setup: (chart) => { void new Promise<typeof months>((done) => setTimeout(() => done(months), 600)).then((rows) => (chart.data = rows)); },",
  props: {
    data: [{ month: 'Loading', sales: 1 }],
    setup: (chart) => {
      void new Promise<typeof months>((done) =>
        setTimeout(() => done(months), 600),
      ).then((rows) => (chart.data = rows));
    },
  },
});
