import {
  barChartExample,
  note,
  button,
  many,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A01-F06',
  title: 'Automatic Renderer Selection and Fallback',
  description: '`auto` picks the renderer by the number of bars.',
  expectedBehavior: 'With many bars it switches to canvas and reports it.',
  code: "  performance: { renderMode: 'auto', renderModeThresholds: { canvas: 200 } },\n  setup: (chart, target) => {\n    const log = note(target);\n    button(target, 'Load 500', () => (chart.data = many(500)));\n    button(target, 'Which renderer?', () => log(chart.getActiveRenderMode()));\n  },",
  props: {
    performance: { renderMode: 'auto', renderModeThresholds: { canvas: 200 } },
    setup: (chart, target) => {
      const log = note(target);
      button(target, 'Load 500', () => (chart.data = many(500)));
      button(target, 'Which renderer?', () => log(chart.getActiveRenderMode()));
    },
  },
});
