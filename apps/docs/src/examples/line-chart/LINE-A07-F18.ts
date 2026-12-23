import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A07-F18',
  title: 'Axis titles',
  description: 'Name both axes.',
  expectedBehavior: 'The titles sit beside the labels.',
  code: '  xAxis: { title: "Month" }, yAxis: { title: "Net sales" },',
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    xAxis: { title: 'Month' },
    yAxis: { title: 'Net sales' },
  },
});
