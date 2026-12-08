import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A14-F09',
  title: 'Keyed diffing',
  description: 'Bars keep their identity by category.',
  expectedBehavior: 'Sort: each bar travels to its new place.',
  code: "  animation: { updateDuration: 900 }, buttons: [['Reverse order', (c) => { c.data = [...(c.data as unknown[])].reverse(); }]],",
  props: {
    animation: { updateDuration: 900 },
    buttons: [
      [
        'Reverse order',
        (c) => {
          c.data = [...(c.data as unknown[])].reverse();
        },
      ],
    ],
  },
});
