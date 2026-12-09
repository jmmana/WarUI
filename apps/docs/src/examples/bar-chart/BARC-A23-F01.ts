import { barChartExample, button, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A23-F01',
  title: 'Enable the Built-in Toolbar',
  description:
    '`toolbar: true` adds the default tools; the button below switches it off and on.',
  expectedBehavior:
    'Zoom in, zoom out, reset, export, orientation and table tools appear in that order and leave when switched off.',
  code: "  data: days, toolbar: true,\n  setup: (chart, target) => button(target, 'Toggle toolbar', () => (chart.toolbar = !chart.toolbar)),",
  props: {
    data: days,
    toolbar: true,
    setup: (chart, target) =>
      button(target, 'Toggle toolbar', () => (chart.toolbar = !chart.toolbar)),
  },
});
