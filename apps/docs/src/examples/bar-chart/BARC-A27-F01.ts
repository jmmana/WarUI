import { barChartExample, note, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A27-F01',
  title: 'Typed Options Schema with Documented Defaults',
  description: 'Every option is a typed property with a default.',
  expectedBehavior:
    'The resolved options list shows defaults for what you did not set.',
  code: "  setup: (chart, target) => {\n    const log = note(target);\n    button(target, 'Show resolved options', () => {\n      const { data, ...rest } = chart.getOptions();\n      log(JSON.stringify(rest));\n    });\n    button(target, 'Set barRatio 0.4', () => chart.setOptions({ barRatio: 0.4 }));\n  },",
  props: {
    setup: (chart, target) => {
      const log = note(target);
      button(target, 'Show resolved options', () => {
        const { data, ...rest } = chart.getOptions();
        log(JSON.stringify(rest));
      });
      button(target, 'Set barRatio 0.4', () =>
        chart.setOptions({ barRatio: 0.4 }),
      );
    },
  },
});
