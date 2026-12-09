import { barChartExample, teams } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A21-F12',
  title: 'Animated rank changes',
  description: 'Animated rank changes.',
  expectedBehavior: 'Bars slide to their new rank.',
  code: "  data: teams, orientation: 'horizontal', showValues: true, race: { transitionMs: 700, easing: 'ease-in-out', interruptBehavior: 'retarget' }, buttons: [['Boost last place', (c) => { const last = c.data.at(-1); c.updateValues([{ month: last.month, sales: 40 }], 'increment'); }]], onEvent: 'war-transition-end',",
  props: {
    data: teams,
    orientation: 'horizontal',
    showValues: true,
    race: {
      transitionMs: 700,
      easing: 'ease-in-out',
      interruptBehavior: 'retarget',
    },
    buttons: [
      [
        'Boost last place',
        (c) => {
          const last = c.data.at(-1);
          c.updateValues([{ month: last.month, sales: 40 }], 'increment');
        },
      ],
    ],
    onEvent: 'war-transition-end',
  },
});
