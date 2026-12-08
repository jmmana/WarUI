import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A14-F01',
  title: 'Enter animation',
  description: 'Bars grow from the baseline in 400ms.',
  expectedBehavior: 'Press Replay.',
  code: "  buttons: [['Replay', (c) => { const rows = c.data as unknown[]; c.data = []; void c.updateComplete.then(() => { c.data = rows; }); }]],",
  props: {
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
