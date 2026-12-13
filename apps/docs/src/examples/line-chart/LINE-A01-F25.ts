import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A01-F25',
  title: 'Ordinal x with explicit order',
  description: 'Absent categories stay as gaps.',
  expectedBehavior: 'Sprint S3 appears with no value.',
  code: "  xAxis: { categoryOrder: ['S1', 'S2', 'S3'] },",
  props: {
    data: [
      { month: 'S2', net: 5 },
      { month: 'S1', net: 3 },
    ],
    series: [{ yField: 'net' }],
    xAxis: { categoryOrder: ['S1', 'S2', 'S3'] },
    setup: (chart, target) => {},
  },
});
