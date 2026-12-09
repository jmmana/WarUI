import { barChartExample, mixed, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A15-F11',
  title: 'Sequential and Diverging Value Color Scales',
  description: 'Sequential and diverging color scales on values.',
  expectedBehavior:
    'Bars shade by value and the gradient legend shows the scale; the midpoint moves the neutral color.',
  code: "  data: mixed, encoding: { scale: { type: 'diverging', mid: 0 }, legend: true },\n  setup: (chart, target) => {\n    button(target, 'Sequential', () => (chart.encoding = { scale: { type: 'sequential' }, legend: true }));\n    button(target, 'Midpoint 30', () => (chart.encoding = { scale: { type: 'diverging', mid: 30 }, legend: true }));\n  },",
  props: {
    data: mixed,
    encoding: { scale: { type: 'diverging', mid: 0 }, legend: true },
    setup: (chart, target) => {
      button(
        target,
        'Sequential',
        () =>
          (chart.encoding = { scale: { type: 'sequential' }, legend: true }),
      );
      button(
        target,
        'Midpoint 30',
        () =>
          (chart.encoding = {
            scale: { type: 'diverging', mid: 30 },
            legend: true,
          }),
      );
    },
  },
});
