import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A15-F15',
  title: 'Interaction State Styling Tokens',
  description: 'Tokens for hover, dimming, selection and focus ring.',
  expectedBehavior:
    'Hover fades the others; selected and focused bars get their strokes.',
  code: "  series: twoSeries, selectionMode: 'multiple', hover: { dimOthers: true },\n  style: { '--war-barchart-dim-opacity': '0.25', '--war-barchart-bar-selected-stroke': 'var(--war-color-danger)', '--war-barchart-focus-ring-color': 'var(--war-color-warning)', '--war-barchart-focus-ring-width': '4px' },",
  props: {
    series: twoSeries,
    selectionMode: 'multiple',
    hover: { dimOthers: true },
    style: {
      '--war-barchart-dim-opacity': '0.25',
      '--war-barchart-bar-selected-stroke': 'var(--war-color-danger)',
      '--war-barchart-focus-ring-color': 'var(--war-color-warning)',
      '--war-barchart-focus-ring-width': '4px',
    },
  },
});
