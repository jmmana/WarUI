import { barChartExample, note, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A27-F14',
  title: 'Plugin Error Isolation and Health Reporting',
  description: 'A failing plugin is isolated and then disabled.',
  expectedBehavior:
    'The chart keeps working; the health report shows the failures.',
  code: "  onEvent: 'war-plugin-error',\n  setup: (chart, target) => {\n    chart.plugins = [{ id: 'broken', draw: () => { throw new Error('boom'); } }];\n    const log = note(target);\n    button(target, 'Update', () => chart.updateBar('Jan', { sales: 50 }));\n    button(target, 'Health', () => log(JSON.stringify(chart.getPluginHealth())));\n  },",
  props: {
    onEvent: 'war-plugin-error',
    setup: (chart, target) => {
      chart.plugins = [
        {
          id: 'broken',
          draw: () => {
            throw new Error('boom');
          },
        },
      ];
      const log = note(target);
      button(target, 'Update', () => chart.updateBar('Jan', { sales: 50 }));
      button(target, 'Health', () =>
        log(JSON.stringify(chart.getPluginHealth())),
      );
    },
  },
});
