import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A14-F12',
  title: 'Phase timing',
  description: 'Enter and update have their own length.',
  expectedBehavior: 'Replay is slow, changes are fast.',
  code: "  animation: { duration: 1500, updateDuration: 200 }, buttons: [['Replay', (c) => { const rows = c.data as unknown[]; c.data = []; void c.updateComplete.then(() => { c.data = rows; }); }], ['Reverse', (c) => { c.data = [...(c.data as unknown[])].reverse(); }]],",
  props: {
    animation: { duration: 1500, updateDuration: 200 },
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
      [
        'Reverse',
        (c) => {
          c.data = [...(c.data as unknown[])].reverse();
        },
      ],
    ],
  },
});
