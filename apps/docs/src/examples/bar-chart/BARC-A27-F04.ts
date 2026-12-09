import { barChartExample, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A27-F04',
  title: 'Instance Lifecycle Methods',
  description: 'Suspend, resume, refresh and destroy.',
  expectedBehavior: 'Changes made while suspended appear together on resume.',
  code: "  setup: (chart, target) => {\n    button(target, 'Suspend', () => chart.suspendUpdates());\n    button(target, 'Change data', () => chart.updateBar('Jan', { sales: 90 }));\n    button(target, 'Resume', () => chart.resumeUpdates());\n    button(target, 'Refresh layout', () => chart.refreshLayout());\n    button(target, 'Destroy', () => chart.destroy());\n  },",
  props: {
    setup: (chart, target) => {
      button(target, 'Suspend', () => chart.suspendUpdates());
      button(target, 'Change data', () =>
        chart.updateBar('Jan', { sales: 90 }),
      );
      button(target, 'Resume', () => chart.resumeUpdates());
      button(target, 'Refresh layout', () => chart.refreshLayout());
      button(target, 'Destroy', () => chart.destroy());
    },
  },
});
