import { barChartExample, button, many } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A19-F19',
  title: 'Device Pixel Ratio and Browser Zoom Crispness',
  description:
    'The canvas renderer scales its backing store by the pixel ratio.',
  expectedBehavior:
    'At ratio 1 the canvas is soft on a retina screen; at 3 it is crisp.',
  code: "  data: many(400), performance: { renderMode: 'canvas', pixelRatio: 1 },\n  setup: (chart, target) => {\n    for (const pixelRatio of [1, 2, 3]) button(target, `Ratio ${pixelRatio}`, () => (chart.performance = { renderMode: 'canvas', pixelRatio }));\n  },",
  props: {
    data: many(400),
    performance: { renderMode: 'canvas', pixelRatio: 1 },
    setup: (chart, target) => {
      for (const pixelRatio of [1, 2, 3])
        button(
          target,
          `Ratio ${pixelRatio}`,
          () => (chart.performance = { renderMode: 'canvas', pixelRatio }),
        );
    },
  },
});
