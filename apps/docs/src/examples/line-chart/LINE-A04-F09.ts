import { lineChartExample, monthly } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F09',
  title: 'Band with its line',
  description: 'A mean line over its range.',
  expectedBehavior: 'The mean line sits inside the band.',
  code: "  series: [{ yField: 'net', band: { low: 'lo', high: 'hi' } }],",
  props: {
    data: monthly.map((r, i) => ({
      ...r,
      lo: r.net * 0.85,
      hi: r.net * 1.15,
      sd: 4000 + i * 500,
      cost: r.cost ?? 40000,
    })),
    series: [{ yField: 'net', name: 'Mean', band: { low: 'lo', high: 'hi' } }],
    setup: (chart, target) => {},
  },
});
