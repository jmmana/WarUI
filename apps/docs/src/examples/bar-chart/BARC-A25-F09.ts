import {
  barChartExample,
  twoSeries,
  note,
  button,
  deserializeState,
  serializeState,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A25-F09',
  title: 'JSON Serialize and Deserialize Helpers',
  description:
    '`serializeState` and `deserializeState` wrap state in a versioned envelope.',
  expectedBehavior:
    'A saved envelope restores the view; broken text gives a readable error.',
  code: "  series: twoSeries, legend: true,\n  setup: (chart, target) => {\n    let saved = '';\n    const log = note(target);\n    button(target, 'Save', () => log((saved = serializeState(chart.getState(), { chartId: 'sales' }))));\n    button(target, 'Restore', () => saved && chart.setState(deserializeState(saved, { chartId: 'sales' }).state));\n    button(target, 'Paste junk', () => {\n      try {\n        deserializeState('not json');\n      } catch (error) {\n        log(String(error));\n      }\n    });\n  },",
  props: {
    series: twoSeries,
    legend: true,
    setup: (chart, target) => {
      let saved = '';
      const log = note(target);
      button(target, 'Save', () =>
        log((saved = serializeState(chart.getState(), { chartId: 'sales' }))),
      );
      button(
        target,
        'Restore',
        () =>
          saved &&
          chart.setState(deserializeState(saved, { chartId: 'sales' }).state),
      );
      button(target, 'Paste junk', () => {
        try {
          deserializeState('not json');
        } catch (error) {
          log(String(error));
        }
      });
    },
  },
});
