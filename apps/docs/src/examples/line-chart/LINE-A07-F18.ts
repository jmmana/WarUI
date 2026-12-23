import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A07-F18',
  title: 'Axis titles',
  description: 'Name both axes.',
  expectedBehavior: 'Titles with a unit line, the value one ending at the top.',
  code: '  xAxis: { title: "Month" }, yAxis: { title: { text: "Net sales", subtitle: "US dollars", align: "end" } },',
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    xAxis: { title: 'Month' },
    yAxis: {
      title: { text: 'Net sales', subtitle: 'US dollars', align: 'end' },
    },
  },
});
