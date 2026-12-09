import {
  barChartExample,
  note,
  button,
  days,
  deserializeState,
  serializeState,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A23-F24',
  title: 'Persisting Toolbar State',
  description: '`getState` and `setState` carry zoom, orientation and table.',
  expectedBehavior: 'Save the view, change it, then restore it exactly.',
  code: "  data: days, toolbar: true,\n  setup: (chart, target) => {\n    let saved = '';\n    const log = note(target);\n    button(target, 'Copy view', () => log((saved = serializeState(chart.getState()))));\n    button(target, 'Apply view', () => saved && chart.setState(deserializeState(saved).state));\n  },",
  props: {
    data: days,
    toolbar: true,
    setup: (chart, target) => {
      let saved = '';
      const log = note(target);
      button(target, 'Copy view', () =>
        log((saved = serializeState(chart.getState()))),
      );
      button(
        target,
        'Apply view',
        () => saved && chart.setState(deserializeState(saved).state),
      );
    },
  },
});
