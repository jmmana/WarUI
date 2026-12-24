import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A06-F17',
  title: 'Axis inversion',
  description: 'Either axis can run the other way.',
  expectedBehavior: 'The last month is first and the values grow downwards.',
  code: `  yAxis: { reverse: true }, xAxis: { reverse: true }`,
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    yAxis: { reverse: true },
    xAxis: { reverse: true },
  },
});
