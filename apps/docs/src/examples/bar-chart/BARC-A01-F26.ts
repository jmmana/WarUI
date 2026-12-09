import { barChartExample, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A01-F26',
  title: 'Render Lifecycle Events and Manual Redraw',
  description: 'Render events and manual redraw.',
  expectedBehavior: 'Each render raises `war-render-complete`.',
  code: "  onEvent: 'war-render-complete',\n  setup: (chart, target) => button(target, 'Redraw', () => chart.invalidate()),",
  props: {
    onEvent: 'war-render-complete',
    setup: (chart, target) =>
      button(target, 'Redraw', () => chart.invalidate()),
  },
});
