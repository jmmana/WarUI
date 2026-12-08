import { barChartExample, many } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A20-F02',
  title: 'Automatic render mode',
  description: 'Automatic render mode.',
  expectedBehavior: 'The mode changes with the number of bars.',
  code: "  performance: { renderMode: 'auto', renderModeThresholds: { canvas: 100, webgl: 1000 } }, onEvent: 'war-render-mode-change', buttons: [['50 bars', (c) => { c.data = many(50); }], ['500 bars', (c) => { c.data = many(500); }], ['2000 bars', (c) => { c.data = many(2000); }]],",
  props: {
    performance: {
      renderMode: 'auto',
      renderModeThresholds: { canvas: 100, webgl: 1000 },
    },
    onEvent: 'war-render-mode-change',
    buttons: [
      [
        '50 bars',
        (c) => {
          c.data = many(50);
        },
      ],
      [
        '500 bars',
        (c) => {
          c.data = many(500);
        },
      ],
      [
        '2000 bars',
        (c) => {
          c.data = many(2000);
        },
      ],
    ],
  },
});
