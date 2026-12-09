import { barChartExample, months } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A24-F08',
  title: 'Shared Category Tooltip and Crosshair for Mixed Series',
  description: 'A shared tooltip lists bars and overlays of the category.',
  expectedBehavior: 'Each value uses the format of its axis.',
  code: "  data: months.map((m) => ({ ...m, margin: m.costs / m.sales })), tooltipMode: 'shared', tooltipOptions: { crosshair: true },\n  combo: { series: [{ type: 'line', key: 'margin', label: 'Margin', axis: 'secondary' }], secondary: { format: (v) => `${Math.round(v * 100)}%` } },",
  props: {
    data: months.map((m) => ({ ...m, margin: m.costs / m.sales })),
    tooltipMode: 'shared',
    tooltipOptions: { crosshair: true },
    combo: {
      series: [
        { type: 'line', key: 'margin', label: 'Margin', axis: 'secondary' },
      ],
      secondary: { format: (v) => `${Math.round(v * 100)}%` },
    },
  },
});
