import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A05-F04',
  title: 'Marker colours',
  description: 'Fill, stroke, stroke width and opacity.',
  expectedBehavior: 'Hollow markers with a thick stroke.',
  code: "  markers: { fill: 'var(--war-color-surface)', stroke: 'var(--war-color-primary)', strokeWidth: 2 },",
  props: {
    series: [
      {
        yField: 'net',
        name: 'Net',
        markers: {
          size: 10,
          fill: 'var(--war-color-surface)',
          stroke: 'var(--war-color-primary)',
          strokeWidth: 2,
        },
      },
    ],
    setup: (chart, target) => {},
  },
});
