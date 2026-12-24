import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A07-F14',
  title: 'Minor ticks',
  description: 'Marks between the major ticks.',
  expectedBehavior: 'Four parts between two labels.',
  code: '  yAxis: { minorTicks: { count: 4, length: 4 } },',
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    yAxis: { minorTicks: { count: 4, length: 4 } },
  },
});
