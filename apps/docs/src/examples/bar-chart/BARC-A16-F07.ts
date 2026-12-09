import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A16-F07',
  title: 'Quantized steps',
  description: 'Discrete steps by value or by rank.',
  expectedBehavior:
    'Only four shades appear; the button switches to quantiles.',
  code: "  encoding: { scale: { type: 'quantize', steps: 4 }, legend: true }, data: days.slice(0, 12), buttons: [['Quantile steps', (c) => { c.encoding = { scale: { type: 'quantile', steps: 4 }, legend: true }; }]],",
  props: {
    encoding: { scale: { type: 'quantize', steps: 4 }, legend: true },
    data: days.slice(0, 12),
    buttons: [
      [
        'Quantile steps',
        (c) => {
          c.encoding = { scale: { type: 'quantile', steps: 4 }, legend: true };
        },
      ],
    ],
  },
});
