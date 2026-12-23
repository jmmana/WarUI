import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A06-F05',
  title: 'Baseline',
  description: 'A value the axis always holds.',
  expectedBehavior: 'The axis starts at the baseline, not at zero.',
  code: `  yAxis: { includeZero: false, baseline: 30000 }`,
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    yAxis: { includeZero: false, baseline: 30000 },
  },
});
