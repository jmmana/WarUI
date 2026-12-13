import { lineChartExample, monthly } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A02-F19',
  title: 'Independent stacks',
  description: 'Each stack id forms its own stack; others stay flat.',
  expectedBehavior: 'Two stacks and one plain line share the chart.',
  code: "  series: [{ yField: 'cost', stack: 'a' }, { yField: 'net', stack: 'b' }],",
  props: {
    data: monthly.map((r) => ({ ...r, cost: r.cost ?? 0, other: 20000 })),
    series: [
      { id: 'c', yField: 'cost', name: 'Cost', stack: 'a' },
      { id: 'o', yField: 'other', name: 'Other', stack: 'a' },
      { id: 'n', yField: 'net', name: 'Net', stack: 'b' },
    ],
    setup: (chart, target) => {},
  },
});
