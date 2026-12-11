import { lineChartExample, monthly } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A02-F22',
  title: 'Secondary y axis',
  description: 'Bind a series to the right-hand axis.',
  expectedBehavior: 'Cost uses its own scale.',
  code: "  series: [{ yField: 'cost', axis: 'y2' }],",
  props: {
    data: monthly.map((r) => ({ ...r, orders: 200 + r.net / 1000 })),
    series: [
      { yField: 'net', name: 'Net' },
      { yField: 'orders', name: 'Orders', axis: 'y2' },
    ],
    setup: (chart, target) => {},
  },
});
