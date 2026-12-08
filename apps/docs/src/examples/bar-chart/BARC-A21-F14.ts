import { barChartExample, teams } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A21-F14',
  title: 'Interpolated values',
  description: 'Interpolated values.',
  expectedBehavior: 'Bars and labels count up between snapshots.',
  code: "  data: teams, orientation: 'horizontal', showValues: true, race: { interpolate: true, frameDurationMs: 1500 }, buttons: [['Boost last place', (c) => { const last = c.data.at(-1); c.updateValues([{ month: last.month, sales: 40 }], 'increment'); }]],",
  props: {
    data: teams,
    orientation: 'horizontal',
    showValues: true,
    race: { interpolate: true, frameDurationMs: 1500 },
    buttons: [
      [
        'Boost last place',
        (c) => {
          const last = c.data.at(-1);
          c.updateValues([{ month: last.month, sales: 40 }], 'increment');
        },
      ],
    ],
  },
});
