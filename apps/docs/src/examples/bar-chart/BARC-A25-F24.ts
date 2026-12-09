import {
  barChartExample,
  twoSeries,
  note,
  button,
  diffState,
  isStateEqual,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A25-F24',
  title: 'State Diff and Equality Helpers',
  description: '`diffState` and `isStateEqual` compare states.',
  expectedBehavior:
    'A "Modified" line lists the differences and clears after revert.',
  code: "  series: twoSeries, legend: true, stateOptions: {},\n  setup: (chart, target) => {\n    const log = note(target, 'Unchanged');\n    const start = { hidden: [], orientation: 'vertical' as const };\n    chart.addEventListener('war-state-change', () => {\n      const now = { hidden: chart.hiddenSeries, orientation: chart.orientation };\n      log(isStateEqual(start, now) ? 'Unchanged' : `Modified ${JSON.stringify(diffState(start, now))}`);\n    });\n    button(target, 'Revert', () => chart.resetState());\n  },",
  props: {
    series: twoSeries,
    legend: true,
    stateOptions: {},
    setup: (chart, target) => {
      const log = note(target, 'Unchanged');
      const start = { hidden: [], orientation: 'vertical' as const };
      chart.addEventListener('war-state-change', () => {
        const now = {
          hidden: chart.hiddenSeries,
          orientation: chart.orientation,
        };
        log(
          isStateEqual(start, now)
            ? 'Unchanged'
            : `Modified ${JSON.stringify(diffState(start, now))}`,
        );
      });
      button(target, 'Revert', () => chart.resetState());
    },
  },
});
