import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A05-F19',
  title: 'Synchronized zero baselines across axes',
  description: 'Mixed-sign series on two axes share one zero line.',
  expectedBehavior:
    'With syncZero the zero ticks of both axes sit at the same height; domains only grow.',
  code: "  syncZero: true, valueAxes: [{ id: 'q' }],",
  props: {
    data: [
      { m: 'Q1', profit: -20, orders: 300 },
      { m: 'Q2', profit: 80, orders: -50 },
      { m: 'Q3', profit: 55, orders: 120 },
    ],
    categoryKey: 'm',
    series: [
      { key: 'profit', label: 'Profit' },
      { key: 'orders', label: 'Orders', valueAxisId: 'q' },
    ],
    valueAxes: [{ id: 'q', position: 'end' }],
    syncZero: true,
    grid: true,
  },
});
