import { barChartExample, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A19-F21',
  title: 'Minimum-Size Fallback View',
  description: 'Below a width the chart becomes a table or a summary.',
  expectedBehavior: 'Narrow the box under 360px.',
  code: "  resizable: true, responsive: { fallback: { below: 360, mode: 'table' } },\n  setup: (chart, target) => {\n    button(target, 'Width 300', () => (chart.width = 300));\n    button(target, 'Width auto', () => (chart.width = undefined));\n    button(target, 'Summary fallback', () => (chart.responsive = { fallback: { below: 360, mode: 'summary' } }));\n  },",
  props: {
    resizable: true,
    responsive: { fallback: { below: 360, mode: 'table' } },
    setup: (chart, target) => {
      button(target, 'Width 300', () => (chart.width = 300));
      button(target, 'Width auto', () => (chart.width = undefined));
      button(
        target,
        'Summary fallback',
        () =>
          (chart.responsive = { fallback: { below: 360, mode: 'summary' } }),
      );
    },
  },
});
