import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A02-F20',
  title: 'Negative values in stacks',
  description: 'Negatives use their own baseline.',
  expectedBehavior: 'The negative series stacks below zero.',
  code: "  stack: { negatives: 'separate' },",
  props: {
    data: [
      { month: 'Jan', gain: 5, loss: -3 },
      { month: 'Feb', gain: 8, loss: -6 },
      { month: 'Mar', gain: 4, loss: -2 },
    ],
    series: [
      { yField: 'gain', name: 'Gain', stack: true },
      { yField: 'loss', name: 'Loss', stack: true },
    ],
    setup: (chart, target) => {},
  },
});
