import { barChartExample, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A19-F24',
  title: 'Responsive Layout Events and Programmatic API',
  description: 'Layout state, change events and suspend or resume.',
  expectedBehavior:
    'While suspended, resizing does not reflow; resuming applies one pass.',
  code: "  resizable: true, responsive: { breakpoints: [{ name: 'xs', maxWidth: 360 }] }, onEvent: 'war-layout-change',\n  setup: (chart, target) => {\n    button(target, 'Suspend', () => chart.suspendLayout());\n    button(target, 'Resume', () => chart.resumeLayout());\n  },",
  props: {
    resizable: true,
    responsive: { breakpoints: [{ name: 'xs', maxWidth: 360 }] },
    onEvent: 'war-layout-change',
    setup: (chart, target) => {
      button(target, 'Suspend', () => chart.suspendLayout());
      button(target, 'Resume', () => chart.resumeLayout());
    },
  },
});
