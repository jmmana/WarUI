import {
  barChartExample,
  twoSeries,
  button,
  twin,
  memoryStorage,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A25-F10',
  title: 'Built-in Persistence with persistKey',
  description: '`persistKey` saves state and restores it on the next load.',
  expectedBehavior:
    'Change the chart, reload the demo chart, and it comes back; clearing restores defaults.',
  code: "  series: twoSeries, legend: true,\n  setup: (chart, target) => {\n    const persistStorage = memoryStorage();\n    const options = { persistKey: 'demo', persistStorage, persistDebounceMs: 0 };\n    chart.stateOptions = options;\n    button(target, 'Reload chart', () => {\n      target.querySelector('war-bar-chart:last-of-type')?.remove();\n      twin(target, { series: twoSeries, legend: true, stateOptions: options });\n    });\n    button(target, 'Clear saved', () => chart.clearPersistedState());\n  },",
  props: {
    series: twoSeries,
    legend: true,
    setup: (chart, target) => {
      const persistStorage = memoryStorage();
      const options = {
        persistKey: 'demo',
        persistStorage,
        persistDebounceMs: 0,
      };
      chart.stateOptions = options;
      button(target, 'Reload chart', () => {
        target.querySelector('war-bar-chart:last-of-type')?.remove();
        twin(target, {
          series: twoSeries,
          legend: true,
          stateOptions: options,
        });
      });
      button(target, 'Clear saved', () => chart.clearPersistedState());
    },
  },
});
