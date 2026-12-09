import {
  button,
  lineChartExample,
  monthly,
  note,
  twoMeasures,
  usd,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A02-F04',
  title: 'Per-series color and palette fallback',
  description: 'The first series is pinned; the others take palette colors.',
  expectedBehavior:
    'Changing the palette recolors only series without a color.',
  code: "  series: [{ yField: 'net', color: 'var(--war-color-danger)' }, { yField: 'cost' }],",
  props: {
    series: [
      { yField: 'net', name: 'Net sales', color: 'var(--war-color-danger)' },
      { yField: 'cost', name: 'Cost' },
    ],
    setup: (chart, target) => {
      for (const palette of ['default', 'cool', 'mono'] as const)
        button(target, palette, () => {
          chart.palette = palette;
        });
      button(target, 'colorAssignment byId', () => {
        chart.colorAssignment = 'byId';
      });
    },
  },
});
