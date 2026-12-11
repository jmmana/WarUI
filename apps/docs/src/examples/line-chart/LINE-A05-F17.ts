import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A05-F17',
  title: 'Hide dense markers',
  description: 'Markers vanish below a pixel spacing.',
  expectedBehavior: 'With 400 points no markers are drawn.',
  code: '  markers: { minSpacing: 8 },',
  props: {
    data: Array.from({ length: 400 }, (_, i) => ({
      month: 'p' + i,
      net: Math.sin(i / 20) * 40,
    })),
    series: [{ yField: 'net', name: 'Signal', markers: { minSpacing: 8 } }],
    setup: (chart, target) => {},
  },
});
