import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A07-F03',
  title: 'Fixed tick interval',
  description: 'One tick every step.',
  expectedBehavior: 'A tick at 10,000 and every 25,000 from there.',
  code: '  yAxis: { tickInterval: 25000, tickOffset: 10000, maxTickCount: 20 },',
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    yAxis: { tickInterval: 25000, tickOffset: 10000, maxTickCount: 20 },
  },
});
