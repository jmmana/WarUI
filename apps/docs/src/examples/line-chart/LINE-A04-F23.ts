import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F23',
  title: 'Emphasised fills',
  description: 'Hover a legend item to dim other fills.',
  expectedBehavior: 'Other fills fade.',
  code: '  area: true,',
  props: {
    series: [
      { yField: 'net', name: 'Net', area: true },
      { yField: 'cost', name: 'Cost', area: true },
    ],
    setup: (chart, target) => {},
  },
});
