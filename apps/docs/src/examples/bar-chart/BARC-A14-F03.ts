import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A14-F03',
  title: 'Easing presets',
  description: 'Named curves.',
  expectedBehavior: 'Replay: bars overshoot and settle.',
  code: "  animation: { duration: 900, easing: 'backOut' }, buttons: [['Replay', (c) => { const rows = c.data as unknown[]; c.data = []; void c.updateComplete.then(() => { c.data = rows; }); }]],",
  props: {
    animation: { duration: 900, easing: 'backOut' },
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
