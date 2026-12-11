import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A01-F20',
  title: 'Subscribable and async sources',
  description: 'Emissions replace or append.',
  expectedBehavior: 'A pushed record is appended to the line.',
  code: '  source: { subscribe(cb) { ... } },',
  props: {
    data: [],
    series: [{ yField: 'net' }],
    dataOptions: { sourceMode: 'append' },
    source: {
      subscribe: (cb: (v: unknown) => void) => {
        let n = 0;
        const t = setInterval(
          () => cb({ month: 'T' + ++n, net: 4 + (n % 4) * 3 }),
          800,
        );
        return () => clearInterval(t);
      },
    },
    setup: (chart, target) => {},
  },
});
