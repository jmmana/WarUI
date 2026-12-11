import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A05-F10',
  title: 'Size from data',
  description: 'Map a numeric field to the marker size.',
  expectedBehavior: 'Bigger months have bigger markers.',
  code: "  markers: { sizeField: 'net', sizeRange: [4, 18] },",
  props: {
    series: [
      {
        yField: 'net',
        name: 'Net',
        markers: { sizeField: 'net', sizeRange: [4, 18] },
      },
    ],
    setup: (chart, target) => {},
  },
});
