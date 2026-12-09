import { barChartExample, many } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A20-F01',
  title: 'SVG, Canvas or WebGL',
  description: 'SVG, Canvas or WebGL.',
  expectedBehavior: 'Switch the renderer; the bars look the same.',
  code: "  data: many(200), performance: { renderMode: 'canvas' }, onEvent: 'war-render-mode-change', buttons: [['SVG', (c) => { c.performance = { renderMode: 'svg' }; }], ['Canvas', (c) => { c.performance = { renderMode: 'canvas' }; }], ['WebGL', (c) => { c.performance = { renderMode: 'webgl' }; }]],",
  props: {
    data: many(200),
    performance: { renderMode: 'canvas' },
    onEvent: 'war-render-mode-change',
    buttons: [
      [
        'SVG',
        (c) => {
          c.performance = { renderMode: 'svg' };
        },
      ],
      [
        'Canvas',
        (c) => {
          c.performance = { renderMode: 'canvas' };
        },
      ],
      [
        'WebGL',
        (c) => {
          c.performance = { renderMode: 'webgl' };
        },
      ],
    ],
  },
});
