import {
  barChartExample,
  twoSeries,
  note,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A25-F06',
  title: 'Controlled/Uncontrolled Mode Switch Detection',
  description:
    'Switching a slice between controlled and uncontrolled is reported.',
  expectedBehavior: 'The warning names the slice and the direction.',
  code: "  series: twoSeries, legend: true, stateOptions: {},\n  setup: (chart, target) => {\n    const log = note(target);\n    chart.addEventListener('war-state-warning', (event) => log((event as CustomEvent).detail.message));\n    button(target, 'Control hidden', () => (chart.stateOptions = { state: { hidden: [] } }));\n    button(target, 'Release', () => (chart.stateOptions = {}));\n  },",
  props: {
    series: twoSeries,
    legend: true,
    stateOptions: {},
    setup: (chart, target) => {
      const log = note(target);
      chart.addEventListener('war-state-warning', (event) =>
        log((event as CustomEvent).detail.message),
      );
      button(
        target,
        'Control hidden',
        () => (chart.stateOptions = { state: { hidden: [] } }),
      );
      button(target, 'Release', () => (chart.stateOptions = {}));
    },
  },
});
