import {
  barChartExample,
  twoSeries,
  note,
  button,
  mockUrl,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A25-F16',
  title: 'Automatic URL Sync with History',
  description: '`urlSync` writes history entries and follows Back and Forward.',
  expectedBehavior:
    'Each committed change adds an entry; Back restores the previous view.',
  code: "  series: twoSeries, legend: true,\n  setup: (chart, target) => {\n    const log = note(target, 'address: (empty)');\n    const adapter = mockUrl('', (search) => log(`address: ${search}`));\n    chart.stateOptions = { urlSync: { mode: 'push', debounceMs: 50, adapter } };\n    button(target, 'Back', () => adapter.go(-1));\n    button(target, 'Forward', () => adapter.go(1));\n  },",
  props: {
    series: twoSeries,
    legend: true,
    setup: (chart, target) => {
      const log = note(target, 'address: (empty)');
      const adapter = mockUrl('', (search) => log(`address: ${search}`));
      chart.stateOptions = {
        urlSync: { mode: 'push', debounceMs: 50, adapter },
      };
      button(target, 'Back', () => adapter.go(-1));
      button(target, 'Forward', () => adapter.go(1));
    },
  },
});
