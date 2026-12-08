import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A14-F21',
  title: 'Custom easing',
  description: 'Any CSS easing, including spring-like linear().',
  expectedBehavior: 'Replay.',
  code: "  animation: { duration: 1200, easing: 'cubic-bezier(0.2, 1.8, 0.4, 1)' }, buttons: [['Replay', (c) => { const rows = c.data as unknown[]; c.data = []; void c.updateComplete.then(() => { c.data = rows; }); }]],",
  props: {
    animation: { duration: 1200, easing: 'cubic-bezier(0.2, 1.8, 0.4, 1)' },
    buttons: [
      [
        'Replay',
        (c) => {
          const rows = c.data as unknown[];
          c.data = [];
          void c.updateComplete.then(() => {
            c.data = rows;
          });
        },
      ],
    ],
  },
});
