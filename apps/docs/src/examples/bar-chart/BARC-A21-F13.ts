import { barChartExample, teams } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A21-F13',
  title: 'Top-N race',
  description: 'Top-N race.',
  expectedBehavior: 'Only three teams show; the rest are grouped.',
  code: "  data: teams, orientation: 'horizontal', showValues: true, race: { topN: 3, showOthersBar: 'Rest' }, buttons: [['Boost last place', (c) => { const last = c.data.at(-1); c.updateValues([{ month: last.month, sales: 40 }], 'increment'); }]], onEvent: 'war-entered',",
  props: {
    data: teams,
    orientation: 'horizontal',
    showValues: true,
    race: { topN: 3, showOthersBar: 'Rest' },
    buttons: [
      [
        'Boost last place',
        (c) => {
          const last = c.data.at(-1);
          c.updateValues([{ month: last.month, sales: 40 }], 'increment');
        },
      ],
    ],
    onEvent: 'war-entered',
  },
});
