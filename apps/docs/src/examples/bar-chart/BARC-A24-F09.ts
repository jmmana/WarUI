import { barChartExample, mixed } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A24-F09',
  title: 'Zero-Baseline and Tick Alignment Between Dual Axes',
  description: 'Both axes keep zero on one line.',
  expectedBehavior:
    'With alignment the secondary zero matches the primary one.',
  code: "  data: mixed.map((m, i) => ({ ...m, delta: [3, -1, 8, 2][i] })), grid: true,\n  combo: { series: [{ type: 'line', key: 'delta', label: 'Delta', axis: 'secondary' }], secondary: { alignZero: true } },",
  props: {
    data: mixed.map((m, i) => ({ ...m, delta: [3, -1, 8, 2][i] })),
    grid: true,
    combo: {
      series: [
        { type: 'line', key: 'delta', label: 'Delta', axis: 'secondary' },
      ],
      secondary: { alignZero: true },
    },
  },
});
