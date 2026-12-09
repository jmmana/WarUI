import { barChartExample, button, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A23-F13',
  title: 'Custom Tool Icons',
  description: 'Replace glyphs, draw your own icons or show text labels.',
  expectedBehavior: 'The tools show the given glyphs and their names.',
  code: "  data: days, toolbar: { showLabels: true, icons: { zoomIn: '➕', zoomOut: '➖', reset: '↺' } },\n  setup: (chart, target) => button(target, 'Letter icons', () => (chart.toolbar = { iconRenderer: (id: string) => id[0]!.toUpperCase() })),",
  props: {
    data: days,
    toolbar: {
      showLabels: true,
      icons: { zoomIn: '➕', zoomOut: '➖', reset: '↺' },
    },
    setup: (chart, target) =>
      button(
        target,
        'Letter icons',
        () =>
          (chart.toolbar = {
            iconRenderer: (id: string) => id[0]!.toUpperCase(),
          }),
      ),
  },
});
