import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A06-F03',
  title: 'Soft bounds',
  description: 'An axis that reaches at least a value.',
  expectedBehavior: 'The axis reaches 200,000.',
  code: '  yAxis: { softMin: 0, softMax: 200000 },',
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    yAxis: { softMin: 0, softMax: 200000 },
  },
});
