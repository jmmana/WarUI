import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F01',
  title: 'Linear interpolation',
  description: 'Straight segments are the default.',
  expectedBehavior: 'Points are joined by straight lines.',
  code: "  curve: 'linear',",
  props: {
    curve: 'linear',
    setup: (chart, target) => {},
  },
});
