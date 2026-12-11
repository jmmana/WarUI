import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A05-F18',
  title: 'Isolated points stay visible',
  description: 'A point with missing neighbours keeps its marker.',
  expectedBehavior: 'The lone point shows although markers are dense.',
  code: '  markers: { minSpacing: 8 },',
  props: {
    data: Array.from({ length: 300 }, (_, i) => ({
      month: 'p' + i,
      net: i === 100 ? 5 : i > 150 ? i % 9 : null,
    })),
    series: [
      { yField: 'net', name: 'Signal', markers: { minSpacing: 8, size: 9 } },
    ],
    setup: (chart, target) => {},
  },
});
