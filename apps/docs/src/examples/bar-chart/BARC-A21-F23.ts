import { barChartExample, teams } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A21-F23',
  title: 'Live announcements',
  description: 'Live announcements.',
  expectedBehavior: 'A screen reader hears when the leader changes.',
  code: "  data: teams, orientation: 'horizontal', showValues: true, race: {  }, buttons: [['Boost last place', (c) => { const last = c.data.at(-1); c.updateValues([{ month: last.month, sales: 40 }], 'increment'); }]], liveOptions: { announce: { enabled: true, on: 'leaderChange', minIntervalMs: 2000, formatter: (e) => `${e.leader} takes the lead` } },",
  props: {
    data: teams,
    orientation: 'horizontal',
    showValues: true,
    race: {},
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
      announce: {
        enabled: true,
        on: 'leaderChange',
        minIntervalMs: 2000,
        formatter: (e) => `${e.leader} takes the lead`,
      },
    },
  },
});
