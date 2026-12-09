import {
  barChartExample,
  twoSeries,
  note,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A25-F07',
  title: 'getState Snapshot Method',
  description: '`getState` returns a copy of the current state.',
  expectedBehavior:
    'The JSON appears below; changing the copy does not touch the chart.',
  code: "  series: twoSeries, legend: true, selectionMode: 'multiple',\n  setup: (chart, target) => {\n    const log = note(target);\n    button(target, 'Snapshot', () => {\n      const state = chart.getState();\n      log(JSON.stringify(state));\n      state.hidden?.push('Sales');\n    });\n  },",
  props: {
    series: twoSeries,
    legend: true,
    selectionMode: 'multiple',
    setup: (chart, target) => {
      const log = note(target);
      button(target, 'Snapshot', () => {
        const state = chart.getState();
        log(JSON.stringify(state));
        state.hidden?.push('Sales');
      });
    },
  },
});
