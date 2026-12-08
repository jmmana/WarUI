import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A14-F18',
  title: 'Animation events',
  description: 'Start and end are reported.',
  expectedBehavior: 'Replay: the log shows the end event.',
  code: "  animation: { duration: 800 }, onEvent: 'war-animation-end', buttons: [['Replay', (c) => { const rows = c.data as unknown[]; c.data = []; void c.updateComplete.then(() => { c.data = rows; }); }]],",
  props: {
    animation: { duration: 800 },
    onEvent: 'war-animation-end',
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
