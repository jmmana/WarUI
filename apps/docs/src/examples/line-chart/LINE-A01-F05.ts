import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A01-F05',
  title: 'Dotted path accessors',
  description: 'Reach nested values with a dotted path.',
  expectedBehavior: 'Nested latency values are plotted.',
  code: "  series: [{ yField: 'metrics.latency' }],",
  props: {
    data: [
      { month: 'Jan', metrics: { latency: 120 } },
      { month: 'Feb', metrics: { latency: 90 } },
      { month: 'Mar', metrics: { latency: 140 } },
    ],
    series: [{ yField: 'metrics.latency', name: 'Latency' }],
    setup: (chart, target) => {},
  },
});
