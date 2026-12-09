import {
  barChartExample,
  months,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A27-F05',
  title: 'Imperative Data Methods',
  description: 'Set, append, update and remove bars by category.',
  expectedBehavior:
    'Each call changes only its bar and raises `war-data-change`.',
  code: "  onEvent: 'war-data-change',\n  setup: (chart, target) => {\n    button(target, 'Append May', () => chart.appendBars([{ month: 'May', sales: 70 }]));\n    button(target, 'Update Jan', () => chart.updateBar('Jan', { sales: 99 }));\n    button(target, 'Remove Feb', () => chart.removeBar('Feb'));\n    button(target, 'Reset', () => chart.setData(months));\n  },",
  props: {
    onEvent: 'war-data-change',
    setup: (chart, target) => {
      button(target, 'Append May', () =>
        chart.appendBars([{ month: 'May', sales: 70 }]),
      );
      button(target, 'Update Jan', () => chart.updateBar('Jan', { sales: 99 }));
      button(target, 'Remove Feb', () => chart.removeBar('Feb'));
      button(target, 'Reset', () => chart.setData(months));
    },
  },
});
