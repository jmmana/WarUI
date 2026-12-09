import { barChartExample, button, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A23-F02',
  title: 'Toolbar Placement and Alignment',
  description: 'Position, alignment and overlay of the toolbar.',
  expectedBehavior:
    'Each button moves the toolbar; overlay floats it over the plot without shrinking it.',
  code: "  data: days, toolbar: { position: 'top', align: 'end' },\n  setup: (chart, target) => {\n    for (const position of ['top', 'bottom', 'left', 'right'] as const)\n      button(target, position, () => (chart.toolbar = { position }));\n    button(target, 'align start', () => (chart.toolbar = { align: 'start' }));\n    button(target, 'overlay', () => (chart.toolbar = { overlay: true }));\n  },",
  props: {
    data: days,
    toolbar: { position: 'top', align: 'end' },
    setup: (chart, target) => {
      for (const position of ['top', 'bottom', 'left', 'right'] as const)
        button(target, position, () => (chart.toolbar = { position }));
      button(target, 'align start', () => (chart.toolbar = { align: 'start' }));
      button(target, 'overlay', () => (chart.toolbar = { overlay: true }));
    },
  },
});
