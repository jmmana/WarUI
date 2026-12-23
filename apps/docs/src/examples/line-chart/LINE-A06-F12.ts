import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A06-F12',
  title: 'Logarithmic axis',
  description: 'Values spaced by powers of ten.',
  expectedBehavior:
    'Ticks fall on powers of ten; the zero sits at the minimum with a mark.',
  code: '  yAxis: { type: "log", minorTicks: 1, minorGrid: true, nonPositive: "clamp" },',
  props: {
    data: [
      { month: 'Jan', net: 8 },
      { month: 'Feb', net: 90 },
      { month: 'Mar', net: 0 },
      { month: 'Apr', net: 12000 },
      { month: 'May', net: 400000 },
    ],
    series: [{ yField: 'net', name: 'Net' }],
    yAxis: {
      type: 'log',
      minorTicks: 1,
      minorGrid: true,
      nonPositive: 'clamp',
    },
  },
});
