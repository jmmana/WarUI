import { barChartExample, months } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A24-F04',
  title: 'Bar and Scatter Overlay with Band Jitter',
  description: 'Individual observations scattered within each band.',
  expectedBehavior:
    'Points stay inside their band and the same seed repeats the spread.',
  code: "  data: months.map((m, i) => ({ ...m, orders: Array.from({ length: 14 }, (_, n) => m.sales * (0.5 + ((n * 7 + i) % 11) / 20)) })),\n  combo: { series: [{ type: 'scatter', key: 'orders', label: 'Orders', jitter: 0.7, seed: 3, shape: 'diamond', size: 3 }] },",
  props: {
    data: months.map((m, i) => ({
      ...m,
      orders: Array.from(
        { length: 14 },
        (_, n) => m.sales * (0.5 + ((n * 7 + i) % 11) / 20),
      ),
    })),
    combo: {
      series: [
        {
          type: 'scatter',
          key: 'orders',
          label: 'Orders',
          jitter: 0.7,
          seed: 3,
          shape: 'diamond',
          size: 3,
        },
      ],
    },
  },
});
