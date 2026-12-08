import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A14-F06',
  title: 'Enter styles',
  description: 'Grow, fade, slide or none.',
  expectedBehavior: 'Replay: bars slide in.',
  code: "  animation: { enter: 'slide', duration: 900 }, buttons: [['Replay', (c) => { const rows = c.data as unknown[]; c.data = []; void c.updateComplete.then(() => { c.data = rows; }); }]],",
  props: {
    animation: { enter: 'slide', duration: 900 },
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
