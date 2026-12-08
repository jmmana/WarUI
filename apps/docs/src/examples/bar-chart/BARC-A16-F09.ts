import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A16-F09',
  title: 'Encoding legend',
  description: 'Swatches for classes, a gradient for scales.',
  expectedBehavior: 'Switch to see both legends.',
  code: "  encoding: { threshold: { value: 60, aboveLabel: 'On target', belowLabel: 'Behind' }, legend: true }, buttons: [['Gradient', (c) => { c.encoding = { scale: {}, legend: true }; }]],",
  props: {
    encoding: {
      threshold: { value: 60, aboveLabel: 'On target', belowLabel: 'Behind' },
      legend: true,
    },
    buttons: [
      [
        'Gradient',
        (c) => {
          c.encoding = { scale: {}, legend: true };
        },
      ],
    ],
  },
});
