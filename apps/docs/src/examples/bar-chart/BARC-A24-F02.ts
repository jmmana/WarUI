import {
  barChartExample,
  months,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A24-F02',
  title: 'Secondary Value Axis Binding',
  description: 'A line on its own axis on the right.',
  expectedBehavior: 'Rebinding it to the primary axis removes the right axis.',
  code: "  data: months.map((m) => ({ ...m, margin: m.costs / m.sales })), legend: true,\n  combo: { series: [{ type: 'line', key: 'margin', label: 'Margin', axis: 'secondary' }], secondary: { title: 'Margin', colorOf: 'Margin', format: (v) => `${Math.round(v * 100)}%` } },\n  setup: (chart, target) => button(target, 'Bind to primary', () => (chart.combo = { series: [{ type: 'line', key: 'margin', label: 'Margin' }] })),",
  props: {
    data: months.map((m) => ({ ...m, margin: m.costs / m.sales })),
    legend: true,
    combo: {
      series: [
        { type: 'line', key: 'margin', label: 'Margin', axis: 'secondary' },
      ],
      secondary: {
        title: 'Margin',
        colorOf: 'Margin',
        format: (v) => `${Math.round(v * 100)}%`,
      },
    },
    setup: (chart, target) =>
      button(
        target,
        'Bind to primary',
        () =>
          (chart.combo = {
            series: [{ type: 'line', key: 'margin', label: 'Margin' }],
          }),
      ),
  },
});
