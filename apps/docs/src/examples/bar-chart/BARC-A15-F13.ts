import { barChartExample, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A15-F13',
  title: 'Gradient Fills',
  description: 'Linear gradient fills per bar or across the chart.',
  expectedBehavior:
    'Per bar, each shows the whole gradient; per chart, the color follows the height.',
  code: "  appearance: { gradient: { stops: ['var(--war-color-info)', 'var(--war-color-danger)'] } },\n  setup: (chart, target) => {\n    for (const units of ['bar', 'chart'] as const)\n      button(target, units, () => (chart.appearance = { gradient: { stops: ['var(--war-color-info)', 'var(--war-color-danger)'], units } }));\n  },",
  props: {
    appearance: {
      gradient: { stops: ['var(--war-color-info)', 'var(--war-color-danger)'] },
    },
    setup: (chart, target) => {
      for (const units of ['bar', 'chart'] as const)
        button(
          target,
          units,
          () =>
            (chart.appearance = {
              gradient: {
                stops: ['var(--war-color-info)', 'var(--war-color-danger)'],
                units,
              },
            }),
        );
    },
  },
});
