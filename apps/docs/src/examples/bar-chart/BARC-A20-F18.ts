import { barChartExample, many } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A20-F18',
  title: 'WebGL and context loss',
  description: 'WebGL and context loss.',
  expectedBehavior: 'Lose the GPU context and watch the chart recover.',
  code: "  data: many(3000), performance: { renderMode: 'webgl', webgl: { antialias: false, preserveDrawingBuffer: true } }, onEvent: 'war-context-restored', buttons: [['Lose context', (c) => c.simulateContextLoss()]],",
  props: {
    data: many(3000),
    performance: {
      renderMode: 'webgl',
      webgl: { antialias: false, preserveDrawingBuffer: true },
    },
    onEvent: 'war-context-restored',
    buttons: [['Lose context', (c) => c.simulateContextLoss()]],
  },
});
