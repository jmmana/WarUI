import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A07-F04',
  title: 'Explicit tick values',
  description: 'Exactly the ticks you list.',
  expectedBehavior: 'Three ticks; the axis widens to hold the last one.',
  code: '  yAxis: { tickValues: [50000, 90000, 160000], extendToTicks: true },',
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    yAxis: { tickValues: [50000, 90000, 160000], extendToTicks: true },
  },
});
