import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F06',
  title: 'Natural cubic spline',
  description: 'Zero curvature at both ends.',
  expectedBehavior: 'A smooth curve through every point.',
  code: "  curve: 'natural',",
  props: {
    curve: 'natural',
    setup: (chart, target) => {},
  },
});
