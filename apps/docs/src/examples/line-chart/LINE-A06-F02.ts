import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A06-F02',
  title: 'Nice bounds and tick generation',
  description: 'Rounded ends, or the data extent.',
  expectedBehavior: 'The axis ends at the data.',
  code: '  yAxis: { nice: false, tickInterval: 20000 },',
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    yAxis: { nice: false, tickInterval: 20000 },
  },
});
