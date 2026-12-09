import { barChartExample, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A19-F20',
  title: 'Text Scaling and Reflow Compliance',
  description: "Text follows the user's font size and the layout adapts.",
  expectedBehavior: 'At 200% and 320px nothing needs two-way scrolling.',
  code: "  categoryAxis: { overlap: ['wrap', 'rotate', 'hide'] }, resizable: true,\n  setup: (chart, target) => {\n    for (const size of ['0.75rem', '1.1rem', '1.5rem']) button(target, size, () => (chart.style.fontSize = size));\n  },",
  props: {
    categoryAxis: { overlap: ['wrap', 'rotate', 'hide'] },
    resizable: true,
    setup: (chart, target) => {
      for (const size of ['0.75rem', '1.1rem', '1.5rem'])
        button(target, size, () => (chart.style.fontSize = size));
    },
  },
});
