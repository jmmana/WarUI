import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A14-F19',
  title: 'Control from code',
  description: 'Pause, resume and finish.',
  expectedBehavior: 'Replay, then pause or finish.',
  code: "  animation: { duration: 4000 }, buttons: [['Replay', (c) => { const rows = c.data as unknown[]; c.data = []; void c.updateComplete.then(() => { c.data = rows; }); }], ['Pause', (c) => c.pauseAnimations()], ['Resume', (c) => c.resumeAnimations()], ['Finish', (c) => c.finishAnimations()]],",
  props: {
    animation: { duration: 4000 },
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
      ['Pause', (c) => c.pauseAnimations()],
      ['Resume', (c) => c.resumeAnimations()],
      ['Finish', (c) => c.finishAnimations()],
    ],
  },
});
