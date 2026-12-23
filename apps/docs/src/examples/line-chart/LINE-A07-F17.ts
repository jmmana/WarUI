import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A07-F17',
  title: 'Alternating stripes',
  description: 'Every other interval shaded.',
  expectedBehavior: 'Shaded bands behind the line.',
  code: '  yAxis: { stripes: true },',
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    yAxis: { stripes: true },
  },
});
