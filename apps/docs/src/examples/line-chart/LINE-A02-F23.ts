import {
  button,
  lineChartExample,
  monthly,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A02-F23',
  title: 'Axes follow their series',
  description: 'An axis disappears when all of its series are hidden.',
  expectedBehavior: 'Hiding Orders removes the right axis.',
  code: "  chart.hideSeries('orders');",
  props: {
    data: monthly.map((r) => ({ ...r, orders: 200 + r.net / 1000 })),
    series: [
      { id: 'net', yField: 'net', name: 'Net' },
      { id: 'orders', yField: 'orders', name: 'Orders', axis: 'y2' },
    ],
    setup: (chart, target) => {
      button(target, 'Hide orders', () => chart.hideSeries('orders'));
      button(target, 'Show orders', () => chart.showSeries('orders'));
    },
  },
});
