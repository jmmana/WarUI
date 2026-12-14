import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A27-F20',
  title: 'Custom scales via registerScale',
  description:
    'The built-in symlog scale keeps negative and huge values readable.',
  expectedBehavior: 'Ticks sit at 0 and powers of ten on both sides.',
  code: "  valueAxis: { type: 'symlog' },\n  // WarBarChart.registerScale('mine', () => ({ map, invert, ticks, nice }))",
  props: {
    data: [
      { month: 'A', sales: -900 },
      { month: 'B', sales: 4 },
      { month: 'C', sales: 120 },
      { month: 'D', sales: 250000 },
    ],
    valueAxis: { type: 'symlog' },
  },
});
