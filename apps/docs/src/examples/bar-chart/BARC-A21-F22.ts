import { barChartExample, teams } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A21-F22',
  title: 'Reduced motion',
  description: 'Reduced motion.',
  expectedBehavior: 'Rank changes fade instead of sliding.',
  code: "  data: teams, orientation: 'horizontal', showValues: true, race: { transitionMs: 600 }, buttons: [['Boost last place', (c) => { const last = c.data.at(-1); c.updateValues([{ month: last.month, sales: 40 }], 'increment'); }]], liveOptions: { motion: { forceReduced: true, reducedMotionStrategy: 'fade' } },",
  props: {
    data: teams,
    orientation: 'horizontal',
    showValues: true,
    race: { transitionMs: 600 },
    buttons: [
      [
        'Boost last place',
        (c) => {
          const last = c.data.at(-1);
          c.updateValues([{ month: last.month, sales: 40 }], 'increment');
        },
      ],
    ],
    liveOptions: {
      motion: { forceReduced: true, reducedMotionStrategy: 'fade' },
    },
  },
});
