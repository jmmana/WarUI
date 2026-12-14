import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A14-F23',
  title: 'Baseline crossing for negative values',
  description:
    'A bar that changes sign shrinks to zero and grows on the other side.',
  expectedBehavior:
    'through-zero passes the baseline; direct flips straight to the new side.',
  code: "  animation: { update: { signChange: 'through-zero' } },",
  props: {
    data: [
      { month: 'Jan', sales: 42 },
      { month: 'Feb', sales: 38 },
      { month: 'Mar', sales: 61 },
    ],
    animation: { duration: 600, update: { signChange: 'through-zero' } },
    buttons: [
      [
        'Flip signs',
        (c: { data: { month: string; sales: number }[] }) =>
          (c.data = c.data.map((d) => ({ ...d, sales: -d.sales }))),
      ],
    ],
  },
});
