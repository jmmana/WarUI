import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F25',
  title: 'Decimation for huge series',
  description: 'Min/max preserving, so spikes survive.',
  expectedBehavior: '20 000 points draw as about 200.',
  code: '  decimate: 100,',
  props: {
    data: Array.from({ length: 20000 }, (_, i) => ({
      month: 'p' + i,
      net: Math.sin(i / 300) * 50 + (i === 7777 ? 400 : 0),
    })),
    series: [
      {
        yField: 'net',
        name: 'Signal',
        decimate: 100,
        markers: { visible: false },
      },
    ],
    setup: (chart, target) => {},
  },
});
