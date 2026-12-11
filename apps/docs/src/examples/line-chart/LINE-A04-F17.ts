import { lineChartExample, monthly } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F17',
  title: 'Band values in the tooltip',
  description: 'Hover to see the interval.',
  expectedBehavior: 'The tooltip shows value and range.',
  code: "  band: { low: 'lo', high: 'hi' },",
  props: {
    data: monthly.map((r, i) => ({
      ...r,
      lo: r.net * 0.85,
      hi: r.net * 1.15,
      sd: 4000 + i * 500,
      cost: r.cost ?? 40000,
    })),
    series: [{ yField: 'net', name: 'Net', band: { low: 'lo', high: 'hi' } }],
    setup: (chart, target) => {},
  },
});
