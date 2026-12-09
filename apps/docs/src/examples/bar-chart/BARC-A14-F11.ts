import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A14-F11',
  title: 'Stagger order',
  description: 'Index, reverse, value or centre.',
  expectedBehavior: 'Replay: the middle bars start first.',
  code: "  animation: { stagger: 200, order: 'center' }, buttons: [['Replay', (c) => { const rows = c.data as unknown[]; c.data = []; void c.updateComplete.then(() => { c.data = rows; }); }]],",
  props: {
    animation: { stagger: 200, order: 'center' },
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
