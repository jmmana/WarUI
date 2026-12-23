import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A07-F14',
  title: 'Minor ticks',
  description: 'Marks between the major ticks.',
  expectedBehavior: 'Three marks between two labels.',
  code: '  yAxis: { minorTicks: 3 },',
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    yAxis: { minorTicks: 3 },
  },
});
