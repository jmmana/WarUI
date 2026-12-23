import { lineChartExample, monthly } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F08',
  title: 'Range band',
  description: 'Fill between a low and a high value.',
  expectedBehavior: 'A band surrounds the net line.',
  code: "  type: 'range', lowKey: 'lo', highKey: 'hi',",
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
        type: 'range',
        name: 'Expected',
        lowKey: 'lo',
        highKey: 'hi',
        band: { strokeLow: true, strokeHigh: true },
      },
    ],
    setup: (chart, target) => {},
  },
});
