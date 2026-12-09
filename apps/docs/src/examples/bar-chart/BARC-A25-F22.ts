import {
  barChartExample,
  twoSeries,
  note,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A25-F22',
  title: 'Undo and Redo History',
  description: 'Undo and redo over committed changes.',
  expectedBehavior: 'A new change after undo drops the redo branch.',
  code: "  series: twoSeries, legend: true, selectionMode: 'multiple',\n  setup: (chart, target) => {\n    const log = note(target, '0 steps');\n    chart.stateOptions = { historyLimit: 20, onHistoryChange: (h) => log(`${h.size} steps, redo: ${h.canRedo}`) };\n    button(target, 'Undo', () => chart.undoState());\n    button(target, 'Redo', () => chart.redoState());\n  },",
  props: {
    series: twoSeries,
    legend: true,
    selectionMode: 'multiple',
    setup: (chart, target) => {
      const log = note(target, '0 steps');
      chart.stateOptions = {
        historyLimit: 20,
        onHistoryChange: (h) => log(`${h.size} steps, redo: ${h.canRedo}`),
      };
      button(target, 'Undo', () => chart.undoState());
      button(target, 'Redo', () => chart.redoState());
    },
  },
});
