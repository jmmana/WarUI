import {
  barChartExample,
  registerBarShape,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A27-F16',
  title: 'Custom Bar Shapes via registerShape',
  description: 'Register your own shape by name.',
  expectedBehavior:
    'Bars draw as arrows; an invalid path would fall back to rect.',
  code: "  setup: (chart) => {\n    registerBarShape('arrow-demo', ({ x, y, width, height }) => `M${x},${y + height}V${y + 12}L${x + width / 2},${y}L${x + width},${y + 12}V${y + height}Z`);\n    chart.barShape = 'arrow-demo';\n  },",
  props: {
    setup: (chart) => {
      registerBarShape(
        'arrow-demo',
        ({ x, y, width, height }) =>
          `M${x},${y + height}V${y + 12}L${x + width / 2},${y}L${x + width},${y + 12}V${y + height}Z`,
      );
      chart.barShape = 'arrow-demo';
    },
  },
});
