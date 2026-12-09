import { barChartExample, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A19-F17',
  title: 'Hidden-Container Initialization and Recovery',
  description: 'A chart created in a hidden container sizes itself when shown.',
  expectedBehavior:
    'Open the tab: the chart is correct at once; `refreshLayout()` forces it.',
  code: "  setup: (chart, target) => {\n    const tab = chart.parentElement!;\n    const box = target.ownerDocument.createElement('div');\n    box.hidden = true;\n    tab.append(box);\n    box.append(chart);\n    button(target, 'Open tab', () => (box.hidden = !box.hidden));\n    button(target, 'Refresh layout', () => chart.refreshLayout());\n  },",
  props: {
    setup: (chart, target) => {
      const tab = chart.parentElement!;
      const box = target.ownerDocument.createElement('div');
      box.hidden = true;
      tab.append(box);
      box.append(chart);
      button(target, 'Open tab', () => (box.hidden = !box.hidden));
      button(target, 'Refresh layout', () => chart.refreshLayout());
    },
  },
});
