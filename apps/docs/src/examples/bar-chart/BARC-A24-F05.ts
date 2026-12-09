import { barChartExample, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A24-F05',
  title: 'Series Layer and Z-Order Control',
  description: '`layer` and `zIndex` order the overlays against the bars.',
  expectedBehavior: 'The button reverses the stacking.',
  code: "  combo: { series: [{ type: 'area', key: 'costs', label: 'Costs', layer: 'below', zIndex: 1 }, { type: 'line', key: 'sales', label: 'Trend', zIndex: 2 }] }, grid: true,\n  setup: (chart, target) => button(target, 'Area on top', () => (chart.combo = { series: [{ type: 'line', key: 'sales', label: 'Trend', zIndex: 1 }, { type: 'area', key: 'costs', label: 'Costs', zIndex: 2 }] })),",
  props: {
    combo: {
      series: [
        {
          type: 'area',
          key: 'costs',
          label: 'Costs',
          layer: 'below',
          zIndex: 1,
        },
        { type: 'line', key: 'sales', label: 'Trend', zIndex: 2 },
      ],
    },
    grid: true,
    setup: (chart, target) =>
      button(
        target,
        'Area on top',
        () =>
          (chart.combo = {
            series: [
              { type: 'line', key: 'sales', label: 'Trend', zIndex: 1 },
              { type: 'area', key: 'costs', label: 'Costs', zIndex: 2 },
            ],
          }),
      ),
  },
});
