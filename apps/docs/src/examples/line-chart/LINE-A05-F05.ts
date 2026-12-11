import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A05-F05',
  title: 'Automatic shape per series',
  description: 'A different shape for each series.',
  expectedBehavior: 'Net uses squares, cost diamonds.',
  code: "  markers: { cycle: ['square', 'diamond', 'triangle'] },",
  props: {
    markers: { size: 9, cycle: ['square', 'diamond', 'triangle'] },
    setup: (chart, target) => {},
  },
});
