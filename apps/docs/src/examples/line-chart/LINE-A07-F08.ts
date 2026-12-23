import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A07-F08',
  title: 'Tick marks',
  description: 'Short marks outside the plot.',
  expectedBehavior: 'Marks of 8 pixels.',
  code: '  yAxis: { tickSize: 8 },',
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    yAxis: { tickSize: 8 },
  },
});
