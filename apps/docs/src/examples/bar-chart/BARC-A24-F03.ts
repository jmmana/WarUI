import {
  barChartExample,
  months,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A24-F03',
  title: 'Bar and Area Series Overlay',
  description: 'An area behind or in front of the bars, also as a range.',
  expectedBehavior: 'Behind, bars stay opaque; in front, they show through.',
  code: "  data: months.map((m) => ({ ...m, low: m.costs - 10, high: m.costs + 15 })),\n  combo: { series: [{ type: 'area', key: 'high', lowKey: 'low', label: 'Forecast range', layer: 'below' }] },\n  setup: (chart, target) => button(target, 'Area in front', () => (chart.combo = { series: [{ type: 'area', key: 'costs', label: 'Costs', layer: 'above' }] })),",
  props: {
    data: months.map((m) => ({ ...m, low: m.costs - 10, high: m.costs + 15 })),
    combo: {
      series: [
        {
          type: 'area',
          key: 'high',
          lowKey: 'low',
          label: 'Forecast range',
          layer: 'below',
        },
      ],
    },
    setup: (chart, target) =>
      button(
        target,
        'Area in front',
        () =>
          (chart.combo = {
            series: [
              { type: 'area', key: 'costs', label: 'Costs', layer: 'above' },
            ],
          }),
      ),
  },
});
