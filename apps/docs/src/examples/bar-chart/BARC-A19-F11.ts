import {
  barChartExample,
  twoSeries,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A19-F11',
  title: 'Density Modes',
  description: 'Compact, normal, touch or automatic density.',
  expectedBehavior: 'Touch gives larger text and 44px buttons.',
  code: "  series: twoSeries, legend: true, tableToggle: true, responsive: { density: 'auto' },\n  setup: (chart, target) => {\n    for (const density of ['compact', 'normal', 'touch'] as const)\n      button(target, density, () => (chart.responsive = { density }));\n  },",
  props: {
    series: twoSeries,
    legend: true,
    tableToggle: true,
    responsive: { density: 'auto' },
    setup: (chart, target) => {
      for (const density of ['compact', 'normal', 'touch'] as const)
        button(target, density, () => (chart.responsive = { density }));
    },
  },
});
