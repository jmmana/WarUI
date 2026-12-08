import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A16-F22',
  title: 'Animated color changes',
  description: 'Colors transition on data updates.',
  expectedBehavior: 'Press the button: bars move and change color smoothly.',
  code: "  encoding: { threshold: { value: 60 }, legend: true }, buttons: [['Shuffle', (c) => { c.data = (c.data as { month: string; sales: number }[]).map((r) => ({ ...r, sales: 120 - r.sales })); }]],",
  props: {
    encoding: { threshold: { value: 60 }, legend: true },
    buttons: [
      [
        'Shuffle',
        (c) => {
          c.data = (c.data as { month: string; sales: number }[]).map((r) => ({
            ...r,
            sales: 120 - r.sales,
          }));
        },
      ],
    ],
  },
});
