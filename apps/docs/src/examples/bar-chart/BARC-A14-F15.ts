import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A14-F15',
  title: 'Sort transitions',
  description: 'Re-sorting moves bars.',
  expectedBehavior: 'Press Sort by value.',
  code: "  animation: { updateDuration: 900 }, buttons: [['Sort by value', (c) => { c.sort = { by: 'value', direction: 'desc' }; }], ['Original', (c) => { c.sort = undefined; }]],",
  props: {
    animation: { updateDuration: 900 },
    buttons: [
      [
        'Sort by value',
        (c) => {
          c.sort = { by: 'value', direction: 'desc' };
        },
      ],
      [
        'Original',
        (c) => {
          c.sort = undefined;
        },
      ],
    ],
  },
});
