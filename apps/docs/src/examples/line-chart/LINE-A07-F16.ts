import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A07-F16',
  title: 'Minor gridlines',
  description: 'Faint lines at the minor ticks.',
  expectedBehavior: 'Fine lines under the grid lines, without tick marks.',
  code: '  yAxis: { minorGrid: { dash: "1 3" }, minorTicks: { count: 2, visible: false } },',
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    yAxis: {
      minorGrid: { dash: '1 3' },
      minorTicks: { count: 2, visible: false },
    },
  },
});
