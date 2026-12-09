import { barChartExample, note, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A27-F27',
  title: 'Plugin Accessibility and Privacy Contract',
  description: 'Plugins describe and announce through the chart.',
  expectedBehavior:
    'The plugin text reaches screen readers; nothing leaves the page.',
  code: "  setup: (chart, target) => {\n    const log = note(target);\n    chart.plugins = [{ id: 'a11y', draw: ({ bars, addDescription }) => addDescription(`Best month: ${[...bars].sort((a, b) => b.value - a.value)[0]?.category}`) }];\n    button(target, 'Read plugin description', () => log(chart.shadowRoot!.querySelector('.plugin-summary')!.textContent!));\n  },",
  props: {
    setup: (chart, target) => {
      const log = note(target);
      chart.plugins = [
        {
          id: 'a11y',
          draw: ({ bars, addDescription }) =>
            addDescription(
              `Best month: ${[...bars].sort((a, b) => b.value - a.value)[0]?.category}`,
            ),
        },
      ];
      button(target, 'Read plugin description', () =>
        log(chart.shadowRoot!.querySelector('.plugin-summary')!.textContent!),
      );
    },
  },
});
