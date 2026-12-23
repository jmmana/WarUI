import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A06-F17',
  title: 'Axis inversion',
  description: 'The smallest value at the top.',
  expectedBehavior: 'The line is upside down.',
  code: '  yAxis: { reverse: true },',
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    yAxis: { reverse: true },
  },
});
