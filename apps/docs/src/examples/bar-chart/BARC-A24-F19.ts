import {
  barChartExample,
  twin,
  days,
  createChartStateStore,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A24-F19',
  title: 'Synchronized Zoom and Pan',
  description: 'Charts sharing a store zoom and pan together.',
  expectedBehavior: 'Zooming or resetting one moves the other.',
  code: "  data: days,\n  setup: (chart, target) => {\n    const shared = { data: days, zoom: { enabled: true, buttons: true, scrollbar: true }, stateOptions: { store: createChartStateStore(), linkSlices: ['viewport' as const] } };\n    Object.assign(chart, shared);\n    twin(target, { ...shared, valueKey: 'costs' });\n  },",
  props: {
    data: days,
    setup: (chart, target) => {
      const shared = {
        data: days,
        zoom: { enabled: true, buttons: true, scrollbar: true },
        stateOptions: {
          store: createChartStateStore(),
          linkSlices: ['viewport' as const],
        },
      };
      Object.assign(chart, shared);
      twin(target, { ...shared, valueKey: 'costs' });
    },
  },
});
