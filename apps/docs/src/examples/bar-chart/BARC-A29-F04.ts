import {
  barChartExample,
  months,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A29-F04',
  title: 'Fully Offline and Air-Gapped Rendering',
  description: 'Rendering and export need no network.',
  expectedBehavior:
    'Go offline in the browser tools: redraw and export still work.',
  code: "  toolbar: { items: ['export', 'dataTable'] },\n  setup: (chart, target) => button(target, 'Redraw', () => (chart.data = months.map((m) => ({ ...m, sales: 120 - m.sales })))),",
  props: {
    toolbar: { items: ['export', 'dataTable'] },
    setup: (chart, target) =>
      button(
        target,
        'Redraw',
        () =>
          (chart.data = months.map((m) => ({ ...m, sales: 120 - m.sales }))),
      ),
  },
});
