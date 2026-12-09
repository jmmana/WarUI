import {
  barChartExample,
  twoSeries,
  note,
  memoryStorage,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A25-F26',
  title: 'SSR Hydration of Initial State',
  description: 'Server state renders first; saved state applies afterwards.',
  expectedBehavior:
    'The chart starts as the server sent it, then the local state arrives as a separate `storage` event.',
  code: "  series: twoSeries, legend: true,\n  setup: (chart, target) => {\n    const log = note(target);\n    const sources: string[] = [];\n    chart.addEventListener('war-state-change', (event) => log(`after hydration: ${sources.push((event as CustomEvent).detail.meta.source) && sources}`));\n    chart.stateOptions = { initialState: { orientation: 'horizontal' }, persistKey: 'demo', persistStorage: memoryStorage({ demo: JSON.stringify({ v: 1, state: { hidden: ['Costs'] } }) }) };\n  },",
  props: {
    series: twoSeries,
    legend: true,
    setup: (chart, target) => {
      const log = note(target);
      const sources: string[] = [];
      chart.addEventListener('war-state-change', (event) =>
        log(
          `after hydration: ${sources.push((event as CustomEvent).detail.meta.source) && sources}`,
        ),
      );
      chart.stateOptions = {
        initialState: { orientation: 'horizontal' },
        persistKey: 'demo',
        persistStorage: memoryStorage({
          demo: JSON.stringify({ v: 1, state: { hidden: ['Costs'] } }),
        }),
      };
    },
  },
});
