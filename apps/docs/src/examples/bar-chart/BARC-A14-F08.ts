import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A14-F08',
  title: 'Exit animation for removed bars',
  description: 'Removed bars shrink and fade out instead of vanishing.',
  expectedBehavior:
    'The bar that is removed leaves with the chosen exit; exit type none removes it at once.',
  code: "  animation: { exit: { type: 'shrinkFade', duration: 400 } },",
  props: {
    data: [
      { month: 'Jan', sales: 42 },
      { month: 'Feb', sales: 78 },
      { month: 'Mar', sales: 61 },
      { month: 'Apr', sales: 93 },
    ],
    animation: { exit: { type: 'shrinkFade', duration: 400 } },
    buttons: [
      [
        'Remove last',
        (c: { data: unknown[] }) => (c.data = c.data.slice(0, -1)),
      ],
      [
        'Reset',
        (c: { data: unknown }) =>
          (c.data = [
            { month: 'Jan', sales: 42 },
            { month: 'Feb', sales: 78 },
            { month: 'Mar', sales: 61 },
            { month: 'Apr', sales: 93 },
          ]),
      ],
    ],
  },
});
