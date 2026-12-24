import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A06-F02',
  title: 'Nice bounds',
  description: 'Round steps that stay apart.',
  expectedBehavior: 'Ticks never closer than 60 pixels.',
  code: `  yAxis: { tickCount: 20, minTickSpacing: 60 }`,
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    yAxis: { tickCount: 20, minTickSpacing: 60 },
  },
});
