import { barChartExample, months } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A24-F10',
  title: 'Target Markers via Scatter Overlay (Bullet Style)',
  description: 'Target ticks over the bars, with bars colored against them.',
  expectedBehavior:
    'Bars below target change color and the tick spans most of the band.',
  code: "  data: months.map((m) => ({ ...m, target: 65 })), encoding: { target: { key: 'target' } },\n  combo: { series: [{ type: 'marker', key: 'target', label: 'Target', widthRatio: 0.9 }] },",
  props: {
    data: months.map((m) => ({ ...m, target: 65 })),
    encoding: { target: { key: 'target' } },
    combo: {
      series: [
        { type: 'marker', key: 'target', label: 'Target', widthRatio: 0.9 },
      ],
    },
  },
});
