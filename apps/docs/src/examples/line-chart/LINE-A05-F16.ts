import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A05-F16',
  title: 'Markers on hover only',
  description: 'Hidden at rest, shown while the chart is hovered.',
  expectedBehavior: 'Markers appear when you hover the chart.',
  code: "  markers: { mode: 'hover' },",
  props: {
    series: [
      { yField: 'net', name: 'Net', markers: { mode: 'hover', size: 9 } },
    ],
    setup: (chart, target) => {},
  },
});
