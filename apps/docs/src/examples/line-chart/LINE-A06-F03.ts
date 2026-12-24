import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A06-F03',
  title: 'Bounds and overflow',
  description: 'Hard bounds with a mark for what lies beyond.',
  expectedBehavior: 'Months above the maximum sit on it with a mark.',
  code: `  yAxis: { max: 100000, softMin: 0, overflow: 'clamp' }`,
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    yAxis: { max: 100000, softMin: 0, overflow: 'clamp' },
  },
});
