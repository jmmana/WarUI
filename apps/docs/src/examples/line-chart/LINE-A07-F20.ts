import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A07-F20',
  title: 'Log axis labels',
  description: 'Powers written as powers.',
  expectedBehavior: 'Ticks read as ten to a power.',
  code: `  yAxis: { type: 'log', minorTicks: 1, labels: { logNotation: 'superscript' } }`,
  props: {
    data: [
      { month: 'Jan', net: 8 },
      { month: 'Feb', net: 90 },
      { month: 'Mar', net: 700 },
      { month: 'Apr', net: 9000 },
    ],
    series: [{ yField: 'net', name: 'Net' }],
    yAxis: {
      type: 'log',
      minorTicks: 1,
      labels: { logNotation: 'superscript' },
    },
  },
});
