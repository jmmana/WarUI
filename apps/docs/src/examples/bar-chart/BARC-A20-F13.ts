import { barChartExample, many } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A20-F13',
  title: 'Animation budget',
  description: 'Animation budget.',
  expectedBehavior: 'Above 100 bars the animation is turned off.',
  code: "  data: many(50), performance: { animation: { maxBars: 100, adaptive: true } }, buttons: [['50 bars', (c) => { c.data = many(50); }], ['300 bars', (c) => { c.data = many(300); }]],",
  props: {
    data: many(50),
    performance: { animation: { maxBars: 100, adaptive: true } },
    buttons: [
      [
        '50 bars',
        (c) => {
          c.data = many(50);
        },
      ],
      [
        '300 bars',
        (c) => {
          c.data = many(300);
        },
      ],
    ],
  },
});
