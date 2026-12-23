import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A06-F04',
  title: 'Domain padding',
  description: 'Extra room at both ends.',
  expectedBehavior: 'The line keeps clear of the edges.',
  code: '  yAxis: { padding: 0.2 },',
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    yAxis: { padding: 0.2 },
  },
});
