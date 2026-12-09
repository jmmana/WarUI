import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A15-F16',
  title: 'Typography Tokens',
  description: 'Typography tokens for ticks, titles, labels and legend.',
  expectedBehavior: 'The text takes the family and sizes.',
  code: "  series: twoSeries, legend: true, showValues: true, valueAxis: { title: 'EUR' },\n  style: { '--war-barchart-font-family': 'Georgia, serif', '--war-barchart-tick-font-size': '14px', '--war-barchart-axis-title-font-weight': '800', '--war-barchart-data-label-font-size': '13px', '--war-barchart-legend-font-size': '14px' },",
  props: {
    series: twoSeries,
    legend: true,
    showValues: true,
    valueAxis: { title: 'EUR' },
    style: {
      '--war-barchart-font-family': 'Georgia, serif',
      '--war-barchart-tick-font-size': '14px',
      '--war-barchart-axis-title-font-weight': '800',
      '--war-barchart-data-label-font-size': '13px',
      '--war-barchart-legend-font-size': '14px',
    },
  },
});
