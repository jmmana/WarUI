import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A05-F04',
  title: 'Domain padding',
  description: 'Add headroom and drop zero.',
  expectedBehavior: 'The axis starts near the smallest value.',
  code: '  valueAxis: { includeZero: false, padding: 0.2 }, baseline: 40,',
  props: { valueAxis: { includeZero: false, padding: 0.2 }, baseline: 40 },
});
