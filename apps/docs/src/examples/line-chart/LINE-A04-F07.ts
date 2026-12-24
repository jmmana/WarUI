import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F07',
  title: 'Pattern fills',
  description:
    'Hatch, cross-hatch, dots or lines. Patterns are the recommended way to tell fills apart without colour; the legend swatch names its pattern, and forced colours keep patterns.',
  expectedBehavior: 'Pick a pattern.',
  code: "  area: { pattern: 'hatch' },",
  props: {
    series: [
      { id: 'net', yField: 'net', name: 'Net', area: { pattern: 'hatch' } },
    ],
    setup: (chart, target) => {
      for (const p of ['hatch', 'cross', 'dots', 'lines'] as const)
        button(target, p, () =>
          chart.updateSeries('net', { area: { pattern: p } }),
        );
    },
  },
});
