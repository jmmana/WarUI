import { barChartExample, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A27-F12',
  title: 'Namespaced Plugin Options and Defaults',
  description: 'Options are namespaced by plugin id over defaults.',
  expectedBehavior: 'The line moves with its option.',
  code: "  setup: (chart, target) => {\n    chart.plugins = [{ id: 'goal', defaults: { value: 60 }, draw: ({ plot, scale, options }) => {\n      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');\n      for (const [k, v] of Object.entries({ x1: plot.x, x2: plot.x + plot.width, y1: scale(Number(options.value)), y2: scale(Number(options.value)), style: 'stroke:var(--war-color-danger);stroke-width:2' })) line.setAttribute(k, String(v));\n      return [line];\n    } }];\n    button(target, 'Goal 80', () => (chart.pluginOptions = { goal: { value: 80 } }));\n    button(target, 'Default', () => (chart.pluginOptions = {}));\n  },",
  props: {
    setup: (chart, target) => {
      chart.plugins = [
        {
          id: 'goal',
          defaults: { value: 60 },
          draw: ({ plot, scale, options }) => {
            const line = document.createElementNS(
              'http://www.w3.org/2000/svg',
              'line',
            );
            for (const [k, v] of Object.entries({
              x1: plot.x,
              x2: plot.x + plot.width,
              y1: scale(Number(options.value)),
              y2: scale(Number(options.value)),
              style: 'stroke:var(--war-color-danger);stroke-width:2',
            }))
              line.setAttribute(k, String(v));
            return [line];
          },
        },
      ];
      button(
        target,
        'Goal 80',
        () => (chart.pluginOptions = { goal: { value: 80 } }),
      );
      button(target, 'Default', () => (chart.pluginOptions = {}));
    },
  },
});
