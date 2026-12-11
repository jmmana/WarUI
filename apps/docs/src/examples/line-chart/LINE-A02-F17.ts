import { lineChartExample, monthly } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A02-F17',
  title: 'Stacked lines',
  description: 'Each line shows the running total of those below.',
  expectedBehavior: 'Net sits on top of Cost.',
  code: "  series: [{ yField: 'cost', stack: true }, { yField: 'net', stack: true }],",
  props: {
    data: monthly.map((r) => ({ ...r, cost: r.cost ?? 0 })),
    series: [
      { yField: 'cost', name: 'Cost', stack: true },
      { yField: 'net', name: 'Net', stack: true },
    ],
    setup: (chart, target) => {},
  },
});
