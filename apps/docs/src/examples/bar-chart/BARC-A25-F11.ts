import {
  barChartExample,
  twoSeries,
  note,
  button,
  twin,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A25-F11',
  title: 'Custom and Async Storage Adapters',
  description: 'The storage adapter may be asynchronous.',
  expectedBehavior:
    'The plot stays dimmed until the mock server answers; the failing server falls back to defaults.',
  code: "  series: twoSeries, legend: true,\n  setup: (chart, target) => {\n    const log = note(target, 'loading from the mock server');\n    const saved = JSON.stringify({ v: 1, state: { hidden: ['Costs'] } });\n    chart.stateOptions = {\n      persistKey: 'demo',\n      persistStorage: { get: () => new Promise((done) => setTimeout(() => done(saved), 1200)), set: () => {}, remove: () => {} },\n      onRestore: (state) => log(`restored ${JSON.stringify(state)}`),\n    };\n    button(target, 'Failing server', () => {\n      twin(target, { series: twoSeries, stateOptions: { persistKey: 'x', persistStorage: { get: () => Promise.reject(new Error('offline')), set: () => {}, remove: () => {} }, onPersistError: (e: unknown) => log(`kept defaults: ${e}`) } });\n    });\n  },",
  props: {
    series: twoSeries,
    legend: true,
    setup: (chart, target) => {
      const log = note(target, 'loading from the mock server');
      const saved = JSON.stringify({ v: 1, state: { hidden: ['Costs'] } });
      chart.stateOptions = {
        persistKey: 'demo',
        persistStorage: {
          get: () => new Promise((done) => setTimeout(() => done(saved), 1200)),
          set: () => {},
          remove: () => {},
        },
        onRestore: (state) => log(`restored ${JSON.stringify(state)}`),
      };
      button(target, 'Failing server', () => {
        twin(target, {
          series: twoSeries,
          stateOptions: {
            persistKey: 'x',
            persistStorage: {
              get: () => Promise.reject(new Error('offline')),
              set: () => {},
              remove: () => {},
            },
            onPersistError: (e: unknown) => log(`kept defaults: ${e}`),
          },
        });
      });
    },
  },
});
