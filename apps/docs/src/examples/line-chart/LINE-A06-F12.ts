import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A06-F12',
  title: 'Logarithmic axis',
  description: 'Values spaced by powers of ten.',
  expectedBehavior: 'Ticks fall on powers of ten.',
  code: '  yAxis: { type: "log", minorTicks: 1, minorGrid: true },',
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    yAxis: { type: 'log', minorTicks: 1, minorGrid: true },
  },
});
