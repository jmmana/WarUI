import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A07-F20',
  title: 'Logarithmic ticks',
  description: 'Decades with minor marks.',
  expectedBehavior: 'Minor marks bunch towards the next power.',
  code: '  yAxis: { type: "log", minorTicks: 1 },',
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    yAxis: { type: 'log', minorTicks: 1 },
  },
});
