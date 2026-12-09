import { barChartExample, teams } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A21-F11',
  title: 'Live re-sorting',
  description: 'Live re-sorting.',
  expectedBehavior: 'Bars stay ordered by value.',
  code: "  data: teams, orientation: 'horizontal', showValues: true, race: { sortOrder: 'desc', tieBreak: 'category' }, buttons: [['Boost last place', (c) => { const last = c.data.at(-1); c.updateValues([{ month: last.month, sales: 40 }], 'increment'); }]], onEvent: 'war-rank-changed',",
  props: {
    data: teams,
    orientation: 'horizontal',
    showValues: true,
    race: { sortOrder: 'desc', tieBreak: 'category' },
    buttons: [
      [
        'Boost last place',
        (c) => {
          const last = c.data.at(-1);
          c.updateValues([{ month: last.month, sales: 40 }], 'increment');
        },
      ],
    ],
    onEvent: 'war-rank-changed',
  },
});
