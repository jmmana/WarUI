import {
  barChartExample,
  twoSeries,
  twin,
  days,
  createChartStateStore,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A25-F25',
  title: 'Linked Charts with a Shared State Store',
  description: 'Charts linked through one store.',
  expectedBehavior:
    'Zooming or hiding on one chart moves the other; selection stays independent.',
  code: "  data: days,\n  setup: (chart, target) => {\n    const store = createChartStateStore();\n    const shared = { data: days, series: twoSeries, legend: true, zoom: { enabled: true, buttons: true }, stateOptions: { store, linkSlices: ['viewport' as const, 'hidden' as const] } };\n    Object.assign(chart, shared);\n    twin(target, shared);\n  },",
  props: {
    data: days,
    setup: (chart, target) => {
      const store = createChartStateStore();
      const shared = {
        data: days,
        series: twoSeries,
        legend: true,
        zoom: { enabled: true, buttons: true },
        stateOptions: {
          store,
          linkSlices: ['viewport' as const, 'hidden' as const],
        },
      };
      Object.assign(chart, shared);
      twin(target, shared);
    },
  },
});
