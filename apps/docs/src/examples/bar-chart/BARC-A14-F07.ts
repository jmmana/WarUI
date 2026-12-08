import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A14-F07',
  title: 'Update animation',
  description: 'Value changes are tweened.',
  expectedBehavior: 'Press the button: bars glide to their new height.',
  code: "  animation: { updateDuration: 900 }, buttons: [['Change values', (c) => { c.data = (c.data as { month: string; sales: number }[]).map((r) => ({ ...r, sales: 110 - r.sales })); }]],",
  props: {
    animation: { updateDuration: 900 },
    buttons: [
      [
        'Change values',
        (c) => {
          c.data = (c.data as { month: string; sales: number }[]).map((r) => ({
            ...r,
            sales: 110 - r.sales,
          }));
        },
      ],
    ],
  },
});
