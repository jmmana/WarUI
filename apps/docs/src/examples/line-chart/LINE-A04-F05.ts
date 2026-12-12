import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F05',
  title: 'Gradient fill',
  description: 'Fades from the series colour to transparent.',
  expectedBehavior: 'The fill fades downward.',
  code: '  area: { gradient: true },',
  props: {
    series: [{ yField: 'net', name: 'Net', area: { gradient: true } }],
    setup: (chart, target) => {},
  },
});
