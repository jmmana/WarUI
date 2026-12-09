import {
  barChartExample,
  twoSeries,
  note,
  button,
  twin,
  memoryStorage,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A25-F14',
  title: 'Restore Validation and Sanitization',
  description: 'Restored state is validated; strict mode rejects it whole.',
  expectedBehavior:
    'The lenient chart applies the good part and lists what it dropped.',
  code: "  series: twoSeries, legend: true,\n  setup: (chart, target) => {\n    const log = note(target);\n    const bad = JSON.stringify({ v: 1, state: { hidden: ['Costs'], viewport: 'all', evil: 1 } });\n    const options = (strictRestore: boolean) => ({ persistKey: 'demo', persistStorage: memoryStorage({ demo: bad }), strictRestore, onStateSanitized: (r: { dropped: string[] }) => log(`dropped ${r.dropped}`), onPersistError: (e: unknown) => log(String(e)) });\n    chart.stateOptions = options(false);\n    button(target, 'Strict chart', () => twin(target, { series: twoSeries, stateOptions: options(true) }));\n  },",
  props: {
    series: twoSeries,
    legend: true,
    setup: (chart, target) => {
      const log = note(target);
      const bad = JSON.stringify({
        v: 1,
        state: { hidden: ['Costs'], viewport: 'all', evil: 1 },
      });
      const options = (strictRestore: boolean) => ({
        persistKey: 'demo',
        persistStorage: memoryStorage({ demo: bad }),
        strictRestore,
        onStateSanitized: (r: { dropped: string[] }) =>
          log(`dropped ${r.dropped}`),
        onPersistError: (e: unknown) => log(String(e)),
      });
      chart.stateOptions = options(false);
      button(target, 'Strict chart', () =>
        twin(target, { series: twoSeries, stateOptions: options(true) }),
      );
    },
  },
});
