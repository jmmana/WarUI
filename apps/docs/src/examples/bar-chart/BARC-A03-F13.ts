import { barChartExample, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A03-F13',
  title: 'Keyed Diffing with Enter, Update and Exit',
  description: 'Bars are keyed by category: they enter, update and leave.',
  expectedBehavior: 'Existing bars keep their elements when others change.',
  code: "  setup: (chart, target) => {\n    button(target, 'Add', () => chart.appendBars([{ month: 'May', sales: 55 }]));\n    button(target, 'Remove first', () => chart.removeBar('Jan'));\n  },",
  props: {
    setup: (chart, target) => {
      button(target, 'Add', () =>
        chart.appendBars([{ month: 'May', sales: 55 }]),
      );
      button(target, 'Remove first', () => chart.removeBar('Jan'));
    },
  },
});
