import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A08-F12',
  title: 'Custom legend markers',
  description: 'A function draws each marker.',
  expectedBehavior: 'Entries use a star, hollow when the series is hidden.',
  code: "  series: twoSeries, legend: { renderMarker: ({ hidden }) => (hidden ? '☆' : '★') },",
  props: {
    series: twoSeries,
    legend: { renderMarker: ({ hidden }) => (hidden ? '☆' : '★') },
  },
});
