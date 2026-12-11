import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A05-F02',
  title: 'Marker shapes',
  description: 'Circle, square, diamond, triangle, triangle down and cross.',
  expectedBehavior: 'Pick a shape.',
  code: "  markers: { shape: 'diamond' },",
  props: {
    series: [{ id: 'net', yField: 'net', name: 'Net', markers: { size: 10 } }],
    setup: (chart, target) => {
      for (const s of [
        'circle',
        'square',
        'diamond',
        'triangle',
        'triangleDown',
        'cross',
      ] as const)
        button(target, s, () =>
          chart.updateSeries('net', { markers: { size: 10, shape: s } }),
        );
    },
  },
});
