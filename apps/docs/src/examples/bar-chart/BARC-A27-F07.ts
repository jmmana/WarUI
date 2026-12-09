import { barChartExample, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A27-F07',
  title: 'Imperative Selection and Highlight API',
  description: 'Select and highlight from code.',
  expectedBehavior: 'The buttons and the chart stay in step through the event.',
  code: "  selectionMode: 'multiple', onEvent: 'war-selection-change',\n  setup: (chart, target) => {\n    button(target, 'Select Jan', () => chart.select('Jan|Sales'));\n    button(target, 'Highlight Mar', () => chart.highlight('Mar|Sales'));\n    button(target, 'Clear', () => { chart.clearSelection(); chart.clearHighlight(); });\n  },",
  props: {
    selectionMode: 'multiple',
    onEvent: 'war-selection-change',
    setup: (chart, target) => {
      button(target, 'Select Jan', () => chart.select('Jan|Sales'));
      button(target, 'Highlight Mar', () => chart.highlight('Mar|Sales'));
      button(target, 'Clear', () => {
        chart.clearSelection();
        chart.clearHighlight();
      });
    },
  },
});
