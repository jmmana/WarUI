import { barChartExample, many } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A20-F05',
  title: 'HiDPI scaling',
  description: 'HiDPI scaling.',
  expectedBehavior: 'Cap the canvas resolution to trade sharpness for speed.',
  code: "  data: many(80), performance: { renderMode: 'canvas', maxPixelRatio: 2 }, onEvent: 'war-pixel-ratio-change', buttons: [['Low resolution', (c) => { c.performance = { renderMode: 'canvas', pixelRatio: 0.5 }; }], ['Native', (c) => { c.performance = { renderMode: 'canvas' }; }]],",
  props: {
    data: many(80),
    performance: { renderMode: 'canvas', maxPixelRatio: 2 },
    onEvent: 'war-pixel-ratio-change',
    buttons: [
      [
        'Low resolution',
        (c) => {
          c.performance = { renderMode: 'canvas', pixelRatio: 0.5 };
        },
      ],
      [
        'Native',
        (c) => {
          c.performance = { renderMode: 'canvas' };
        },
      ],
    ],
  },
});
