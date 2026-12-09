import {
  barChartExample,
  twoSeries,
  button,
  twin,
  memoryStorage,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A25-F12',
  title: 'Selective Slice Persistence',
  description: 'Choose which slices persist and for how long.',
  expectedBehavior:
    'Only hidden series come back, and not after their time to live.',
  code: "  series: twoSeries, legend: true,\n  setup: (chart, target) => {\n    let clock = 0;\n    const options = { persistKey: 'demo', persistStorage: memoryStorage(), persistDebounceMs: 0, persistInclude: ['hidden' as const], persistTtl: { hidden: 60_000 }, now: () => clock };\n    chart.stateOptions = options;\n    const reload = () => twin(target, { series: twoSeries, legend: true, stateOptions: { ...options } });\n    button(target, 'Reload', reload);\n    button(target, 'Advance 2 minutes and reload', () => { clock += 120_000; reload(); });\n  },",
  props: {
    series: twoSeries,
    legend: true,
    setup: (chart, target) => {
      let clock = 0;
      const options = {
        persistKey: 'demo',
        persistStorage: memoryStorage(),
        persistDebounceMs: 0,
        persistInclude: ['hidden' as const],
        persistTtl: { hidden: 60_000 },
        now: () => clock,
      };
      chart.stateOptions = options;
      const reload = () =>
        twin(target, {
          series: twoSeries,
          legend: true,
          stateOptions: { ...options },
        });
      button(target, 'Reload', reload);
      button(target, 'Advance 2 minutes and reload', () => {
        clock += 120_000;
        reload();
      });
    },
  },
});
