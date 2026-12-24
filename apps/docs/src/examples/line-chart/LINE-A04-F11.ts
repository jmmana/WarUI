import { lineChartExample, monthly } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F11',
  title: 'Bands from centre and spread',
  description: 'Plus or minus k times a spread field.',
  expectedBehavior: 'The band is net plus or minus two spreads.',
  code: "  band: { compute: { spreadKey: 'sd', multiplier: 2 } },",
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
        band: { compute: { spreadKey: 'sd', multiplier: 2 } },
      },
    ],
    setup: (chart, target) => {},
  },
});
