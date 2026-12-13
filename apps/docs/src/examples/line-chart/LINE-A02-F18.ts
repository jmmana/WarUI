import { lineChartExample, monthly } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A02-F18',
  title: 'Percent stacking',
  description: 'At every x the stack sums to 100.',
  expectedBehavior: 'The axis ends at 100.',
  code: "  series: [{ yField: 'cost', stack: { mode: 'percent' } }, ...],",
  props: {
    data: monthly.map((r) => ({ ...r, cost: r.cost ?? 0 })),
    series: [
      { yField: 'cost', name: 'Cost', stack: { mode: 'percent' } },
      { yField: 'net', name: 'Net', stack: { mode: 'percent' } },
    ],
    setup: (chart, target) => {},
  },
});
