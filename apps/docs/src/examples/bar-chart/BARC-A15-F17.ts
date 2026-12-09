import { barChartExample, mixed } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A15-F17',
  title: 'Axis, Grid and Surface Tokens',
  description: 'Tokens for surface, plot, grid and axis lines.',
  expectedBehavior: 'The grid is dashed and the surfaces take the colors.',
  code: "  grid: true, data: mixed,\n  style: { '--war-barchart-plot-background': 'var(--war-color-surface)', '--war-barchart-grid-color': 'var(--war-color-info)', '--war-barchart-grid-dash': '4 4', '--war-barchart-grid-width': '1px', '--war-barchart-axis-color': 'var(--war-color-primary)', '--war-barchart-baseline-color': 'var(--war-color-danger)' },",
  props: {
    grid: true,
    data: mixed,
    style: {
      '--war-barchart-plot-background': 'var(--war-color-surface)',
      '--war-barchart-grid-color': 'var(--war-color-info)',
      '--war-barchart-grid-dash': '4 4',
      '--war-barchart-grid-width': '1px',
      '--war-barchart-axis-color': 'var(--war-color-primary)',
      '--war-barchart-baseline-color': 'var(--war-color-danger)',
    },
  },
});
