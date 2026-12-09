import { barChartExample, months } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A02-F08',
  title: 'Bullet-Style Bars',
  description: 'A bullet chart: measure, target and ranges.',
  expectedBehavior: 'A thin bar, a target tick and a shaded range.',
  code: "  data: months.map((m) => ({ ...m, target: 70, low: 0, good: 100 })), orientation: 'horizontal', barRatio: 0.35,\n  combo: { series: [{ type: 'area', key: 'good', label: 'Range', layer: 'below', fillOpacity: 0.15 }, { type: 'marker', key: 'target', label: 'Target', widthRatio: 0.7 }] },",
  props: {
    data: months.map((m) => ({ ...m, target: 70, low: 0, good: 100 })),
    orientation: 'horizontal',
    barRatio: 0.35,
    combo: {
      series: [
        {
          type: 'area',
          key: 'good',
          label: 'Range',
          layer: 'below',
          fillOpacity: 0.15,
        },
        { type: 'marker', key: 'target', label: 'Target', widthRatio: 0.7 },
      ],
    },
  },
});
