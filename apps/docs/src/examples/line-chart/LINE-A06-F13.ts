import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A06-F13',
  title: 'Symmetric log axis',
  description: 'A log axis for signed data.',
  expectedBehavior: 'Zero sits between the mirrored ticks.',
  code: '  yAxis: { type: "symlog" },',
  props: {
    data: [
      { month: 'Jan', net: -5000 },
      { month: 'Feb', net: -20 },
      { month: 'Mar', net: 40 },
      { month: 'Apr', net: 90000 },
    ],
    series: [{ yField: 'net', name: 'Net' }],
    yAxis: { type: 'symlog', zeroLine: true },
  },
});
