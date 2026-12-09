import { barChartExample, button, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A23-F19',
  title: 'Programmatic Tool State Control',
  description: '`setToolState` disables, hides or badges a tool.',
  expectedBehavior:
    'Export is dimmed for three seconds while loading; the table tool shows a badge.',
  code: "  data: days, toolbar: true,\n  setup: (chart, target) => {\n    button(target, 'Simulate loading', () => {\n      chart.setToolState('export', { disabled: true });\n      setTimeout(() => chart.setToolState('export', { disabled: false }), 3000);\n    });\n    button(target, 'Badge the table', () => chart.setToolState('dataTable', { badge: 3 }));\n  },",
  props: {
    data: days,
    toolbar: true,
    setup: (chart, target) => {
      button(target, 'Simulate loading', () => {
        chart.setToolState('export', { disabled: true });
        setTimeout(
          () => chart.setToolState('export', { disabled: false }),
          3000,
        );
      });
      button(target, 'Badge the table', () =>
        chart.setToolState('dataTable', { badge: 3 }),
      );
    },
  },
});
