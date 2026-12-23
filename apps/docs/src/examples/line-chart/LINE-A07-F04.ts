import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A07-F04',
  title: 'Explicit tick values',
  description: 'Exactly the ticks you list.',
  expectedBehavior: 'Three ticks.',
  code: '  yAxis: { tickValues: [50000, 90000, 130000] },',
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    yAxis: { tickValues: [50000, 90000, 130000] },
  },
});
