import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A02-F06',
  title: 'Marker shape and mode',
  description: 'Shape, size and visibility mode per series.',
  expectedBehavior: 'Net shows diamonds on hover only; cost shows squares.',
  code: "  series: [{ yField: 'net', markers: { shape: 'diamond', mode: 'hover' } }],",
  props: {
    series: [
      {
        yField: 'net',
        name: 'Net',
        markers: { shape: 'diamond', mode: 'hover', size: 9 },
      },
      { yField: 'cost', name: 'Cost', markers: { shape: 'square', size: 7 } },
    ],
    setup: (chart, target) => {},
  },
});
