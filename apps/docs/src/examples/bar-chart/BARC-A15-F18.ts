import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A15-F18',
  title: 'Bar Shape Tokens',
  description: 'Shape tokens and corner options.',
  expectedBehavior: 'Value ends are rounded and bars carry an outline.',
  code: "  series: twoSeries, cornerRadius: 10, cornerRadiusMode: 'end', categoryGapRatio: 0.35, barPadding: 0.2,\n  style: { '--war-barchart-bar-stroke': 'var(--war-color-on-surface)', '--war-barchart-bar-stroke-width': '1.5px' },",
  props: {
    series: twoSeries,
    cornerRadius: 10,
    cornerRadiusMode: 'end',
    categoryGapRatio: 0.35,
    barPadding: 0.2,
    style: {
      '--war-barchart-bar-stroke': 'var(--war-color-on-surface)',
      '--war-barchart-bar-stroke-width': '1.5px',
    },
  },
});
