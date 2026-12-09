import { barChartExample, button, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A23-F03',
  title: 'Selecting and Ordering Built-in Tools',
  description: '`items` chooses the tools, their order and separators.',
  expectedBehavior: 'The toolbar matches the list; an empty list removes it.',
  code: "  data: days, toolbar: { items: ['reset', 'separator', 'zoomOut', 'zoomIn', 'separator', 'dataTable'] },\n  setup: (chart, target) => {\n    button(target, 'Export only', () => (chart.toolbar = { items: ['export'] }));\n    button(target, 'No tools', () => (chart.toolbar = { items: [] }));\n  },",
  props: {
    data: days,
    toolbar: {
      items: [
        'reset',
        'separator',
        'zoomOut',
        'zoomIn',
        'separator',
        'dataTable',
      ],
    },
    setup: (chart, target) => {
      button(
        target,
        'Export only',
        () => (chart.toolbar = { items: ['export'] }),
      );
      button(target, 'No tools', () => (chart.toolbar = { items: [] }));
    },
  },
});
