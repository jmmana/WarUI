import {
  barChartExample,
  note,
  button,
  days,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A23-F23',
  title: 'Headless Mode with an External Toolbar',
  description: 'Your own buttons drive the chart without the built-in toolbar.',
  expectedBehavior:
    'The external buttons act on the chart and their disabled state follows `war-toolbar-state-change`.',
  code: "  data: days, zoom: { enabled: true }, contextMenu: true,\n  setup: (chart, target) => {\n    button(target, 'Zoom in', () => chart.zoomBy(0.8));\n    button(target, 'Reset', () => chart.resetView(['zoom']));\n    button(target, 'Rotate', () => chart.setOrientation(chart.orientation === 'vertical' ? 'horizontal' : 'vertical'));\n    button(target, 'Table', () => chart.toggleDataTable());\n    const log = note(target);\n    chart.addEventListener('war-toolbar-state-change', (event) => log(`reset disabled: ${(event as CustomEvent).detail.reset.disabled}`));\n  },",
  props: {
    data: days,
    zoom: { enabled: true },
    contextMenu: true,
    setup: (chart, target) => {
      button(target, 'Zoom in', () => chart.zoomBy(0.8));
      button(target, 'Reset', () => chart.resetView(['zoom']));
      button(target, 'Rotate', () =>
        chart.setOrientation(
          chart.orientation === 'vertical' ? 'horizontal' : 'vertical',
        ),
      );
      button(target, 'Table', () => chart.toggleDataTable());
      const log = note(target);
      chart.addEventListener('war-toolbar-state-change', (event) =>
        log(`reset disabled: ${(event as CustomEvent).detail.reset.disabled}`),
      );
    },
  },
});
