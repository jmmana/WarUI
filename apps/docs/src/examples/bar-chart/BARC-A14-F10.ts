import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A14-F10',
  title: 'Staggered growth',
  description: 'Bars start one after another.',
  expectedBehavior: 'Replay.',
  code: "  animation: { stagger: 150 }, buttons: [['Replay', (c) => { const rows = c.data as unknown[]; c.data = []; void c.updateComplete.then(() => { c.data = rows; }); }]],",
  props: {
    animation: { stagger: 150 },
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
