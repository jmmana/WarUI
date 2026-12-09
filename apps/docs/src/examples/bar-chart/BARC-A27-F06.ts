import { barChartExample, note, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A27-F06',
  title: 'Query Methods for Bars and Geometry',
  description: 'Query bars, the plot area and value positions.',
  expectedBehavior:
    'The readout lists matching bars and the pixel of value 50.',
  code: "  setup: (chart, target) => {\n    const log = note(target);\n    button(target, 'Query', () => log(`over 60: ${chart.getBars((b) => b.value > 60).map((b) => b.category)}\\nplot: ${JSON.stringify(chart.getPlotArea())}\\ny(50) = ${chart.valueToPixel(50).toFixed(1)}`));\n  },",
  props: {
    setup: (chart, target) => {
      const log = note(target);
      button(target, 'Query', () =>
        log(
          `over 60: ${chart.getBars((b) => b.value > 60).map((b) => b.category)}\nplot: ${JSON.stringify(chart.getPlotArea())}\ny(50) = ${chart.valueToPixel(50).toFixed(1)}`,
        ),
      );
    },
  },
});
