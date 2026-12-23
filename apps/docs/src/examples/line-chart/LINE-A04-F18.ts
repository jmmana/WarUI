import {
  button,
  lineChartExample,
  note,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F18',
  title: 'Legend swatches',
  description: 'Each swatch shows the fill: gradient, pattern or band.',
  expectedBehavior:
    'A click and the button hide a series the same way; a fill between two series falls back to the baseline.',
  code: "  chart.setSeriesVisibility('cost', false);",
  props: {
    series: [
      { id: 'net', yField: 'net', name: 'Net', area: { gradient: true } },
      {
        id: 'cost',
        yField: 'cost',
        name: 'Cost',
        area: { pattern: 'hatch' },
      },
    ],
    setup: (chart, target) => {
      const say = note(target);
      chart.addEventListener('war-legend-toggle', (event) => {
        const { seriesId, visible } = (
          event as CustomEvent<{ seriesId: string; visible: boolean }>
        ).detail;
        say(`${seriesId} ${visible ? 'shown' : 'hidden'}`);
      });
      for (const swatchStyle of ['auto', 'line', 'area'] as const)
        button(target, `${swatchStyle} swatch`, () => {
          chart.legend = { swatchStyle };
        });
      button(target, 'Toggle Cost from code', () => {
        chart.setSeriesVisibility('cost', !chart.isSeriesVisible('cost'));
      });
    },
  },
});
