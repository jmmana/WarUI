import {
  barChartExample,
  twoSeries,
  note,
  memoryStorage,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A25-F13',
  title: 'State Schema Versioning and Migrations',
  description: 'Migrations upgrade old envelopes step by step.',
  expectedBehavior:
    'The version 1 envelope runs two steps, listed below, and hides Costs.',
  code: "  series: twoSeries, legend: true,\n  setup: (chart, target) => {\n    const trace: string[] = [];\n    const log = note(target);\n    chart.stateOptions = {\n      persistKey: 'demo',\n      persistStorage: memoryStorage({ demo: JSON.stringify({ v: 1, state: { off: 'Costs' } }) }),\n      stateMigrations: { 1: (s) => ({ hiddenSeries: [s.off] }), 2: (s) => ({ hidden: s.hiddenSeries }) },\n      onMigrate: (from, to) => {\n        trace.push(`v${from} to v${to}`);\n        log(trace.join(', '));\n      },\n    };\n  },",
  props: {
    series: twoSeries,
    legend: true,
    setup: (chart, target) => {
      const trace: string[] = [];
      const log = note(target);
      chart.stateOptions = {
        persistKey: 'demo',
        persistStorage: memoryStorage({
          demo: JSON.stringify({ v: 1, state: { off: 'Costs' } }),
        }),
        stateMigrations: {
          1: (s) => ({ hiddenSeries: [s.off] }),
          2: (s) => ({ hidden: s.hiddenSeries }),
        },
        onMigrate: (from, to) => {
          trace.push(`v${from} to v${to}`);
          log(trace.join(', '));
        },
      };
    },
  },
});
