import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A07-F08',
  title: 'Tick marks',
  description: 'Short marks outside the plot.',
  expectedBehavior: 'Value marks point inwards, category marks outwards.',
  code: '  yAxis: { tickSize: 8, tickStyle: { direction: "inside", width: 2 } }, xAxis: { tickSize: 6 },',
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    yAxis: { tickSize: 8, tickStyle: { direction: 'inside', width: 2 } },
    xAxis: { tickSize: 6 },
  },
});
