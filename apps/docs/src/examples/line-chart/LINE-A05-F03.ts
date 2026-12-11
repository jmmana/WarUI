import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A05-F03',
  title: 'Marker size',
  description: 'Diameter of the bounding box in pixels.',
  expectedBehavior: 'Larger markers.',
  code: '  markers: { size: 12 },',
  props: {
    series: [{ id: 'net', yField: 'net', name: 'Net', markers: { size: 6 } }],
    setup: (chart, target) => {
      for (const n of [4, 8, 12, 16])
        button(target, 'Size ' + n, () =>
          chart.updateSeries('net', { markers: { size: n } }),
        );
    },
  },
});
