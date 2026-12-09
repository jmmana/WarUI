import {
  barChartExample,
  twoSeries,
  note,
  mockUrl,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A25-F17',
  title: 'Compact URL Encoding',
  description: 'Long states switch to a compact token.',
  expectedBehavior:
    'The meter counts characters; past the budget the address becomes one token.',
  code: "  series: twoSeries, legend: true, selectionMode: 'multiple',\n  setup: (chart, target) => {\n    const log = note(target);\n    const adapter = mockUrl('', (search) => log(`${search.length} characters: ${search}`));\n    chart.stateOptions = { urlSync: { encoding: 'auto', maxLength: 60, debounceMs: 0, adapter } };\n  },",
  props: {
    series: twoSeries,
    legend: true,
    selectionMode: 'multiple',
    setup: (chart, target) => {
      const log = note(target);
      const adapter = mockUrl('', (search) =>
        log(`${search.length} characters: ${search}`),
      );
      chart.stateOptions = {
        urlSync: { encoding: 'auto', maxLength: 60, debounceMs: 0, adapter },
      };
    },
  },
});
