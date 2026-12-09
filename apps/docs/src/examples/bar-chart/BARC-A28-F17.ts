import {
  barChartExample,
  note,
  button,
  getBar,
  hoverBar,
  readTooltip,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A28-F17',
  title: 'Test utilities: queries and interaction helpers',
  description: 'Query bars, hover them and read the tooltip.',
  expectedBehavior: 'The tooltip text for March is printed.',
  code: "  setup: (chart, target) => {\n    const log = note(target);\n    button(target, 'Run test', async () => {\n      await hoverBar(chart, 'Mar');\n      log(`found: ${Boolean(getBar(chart, 'Mar'))}\\ntooltip: ${readTooltip(chart)}`);\n    });\n  },",
  props: {
    setup: (chart, target) => {
      const log = note(target);
      button(target, 'Run test', async () => {
        await hoverBar(chart, 'Mar');
        log(
          `found: ${Boolean(getBar(chart, 'Mar'))}\ntooltip: ${readTooltip(chart)}`,
        );
      });
    },
  },
});
