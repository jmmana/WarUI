import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A05-F09',
  title: 'Marker style callback',
  description: 'Style by value.',
  expectedBehavior: 'Values above 100000 are danger coloured.',
  code: "  markers: { style: (ctx) => (ctx.value > 100000 ? { fill: 'var(--war-color-danger)' } : undefined) },",
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    markers: {
      size: 9,
      style: (ctx) =>
        ctx.value > 100000 ? { fill: 'var(--war-color-danger)' } : undefined,
    },
    setup: (chart, target) => {},
  },
});
