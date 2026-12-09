import {
  barChartExample,
  twoSeries,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A25-F08',
  title: 'setState and resetState Methods',
  description:
    '`setState` merges slices and `resetState` restores the starting ones.',
  expectedBehavior: 'Presets apply partially; reset returns the chosen slices.',
  code: "  series: twoSeries, legend: true, stateOptions: {},\n  setup: (chart, target) => {\n    button(target, 'Hide costs', () => chart.updateState({ hidden: ['Costs'] }));\n    button(target, 'Horizontal', () => chart.updateState({ orientation: 'horizontal' }));\n    button(target, 'Reset series', () => chart.resetState(['hidden']));\n    button(target, 'Reset all', () => chart.resetState());\n  },",
  props: {
    series: twoSeries,
    legend: true,
    stateOptions: {},
    setup: (chart, target) => {
      button(target, 'Hide costs', () =>
        chart.updateState({ hidden: ['Costs'] }),
      );
      button(target, 'Horizontal', () =>
        chart.updateState({ orientation: 'horizontal' }),
      );
      button(target, 'Reset series', () => chart.resetState(['hidden']));
      button(target, 'Reset all', () => chart.resetState());
    },
  },
});
