import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A01-F18',
  title: 'Promise data with retry',
  description: 'Loading, error and retry states.',
  expectedBehavior: 'An error shows Retry; retrying loads the data.',
  code: "  source: () => fetch('/api/metrics').then((r) => r.json()),",
  props: {
    data: [],
    source: (() => {
      let tries = 0;
      return () =>
        tries++ === 0
          ? Promise.reject(new Error('offline'))
          : Promise.resolve([
              { month: 'Jan', net: 4 },
              { month: 'Feb', net: 8 },
            ]);
    })(),
    series: [{ yField: 'net' }],
    setup: (chart, target) => {},
  },
});
