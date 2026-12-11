import { lineChartExample, monthly } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F08',
  title: 'Range band',
  description: 'Fill between a low and a high value.',
  expectedBehavior: 'A band surrounds the net line.',
  code: "  band: { low: 'lo', high: 'hi' },",
  props: {
    data: monthly.map((r, i) => ({
      ...r,
      lo: r.net * 0.85,
      hi: r.net * 1.15,
      sd: 4000 + i * 500,
      cost: r.cost ?? 40000,
    })),
    series: [
      {
        yField: 'net',
        name: 'Net',
        noLine: true,
        band: { low: 'lo', high: 'hi' },
      },
    ],
    setup: (chart, target) => {},
  },
});
