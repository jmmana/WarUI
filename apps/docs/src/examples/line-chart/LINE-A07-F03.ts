import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A07-F03',
  title: 'Fixed tick interval',
  description: 'One tick every step.',
  expectedBehavior: 'A tick every 25,000.',
  code: '  yAxis: { tickInterval: 25000 },',
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    yAxis: { tickInterval: 25000 },
  },
});
