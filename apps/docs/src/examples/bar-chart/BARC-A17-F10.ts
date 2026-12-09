import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A17-F10',
  title: 'Visible, unobscured focus indicator',
  description: 'A visible focus ring that you can tune.',
  expectedBehavior:
    'Tab to a bar and use the arrows; the ring follows and the bar scrolls into view.',
  code: "  data: days, categoryAxis: { minBandWidth: 40 },\n  style: { '--war-barchart-focus-ring-width': '3px', '--war-barchart-focus-ring-color': 'var(--war-color-on-surface)' },",
  props: {
    data: days,
    categoryAxis: { minBandWidth: 40 },
    style: {
      '--war-barchart-focus-ring-width': '3px',
      '--war-barchart-focus-ring-color': 'var(--war-color-on-surface)',
    },
  },
});
