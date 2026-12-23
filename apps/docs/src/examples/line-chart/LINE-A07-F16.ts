import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A07-F16',
  title: 'Minor gridlines',
  description: 'Faint lines at the minor ticks.',
  expectedBehavior: 'Dotted lines between the grid lines.',
  code: '  yAxis: { minorTicks: 1, minorGrid: true },',
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    yAxis: { minorTicks: 1, minorGrid: true },
  },
});
