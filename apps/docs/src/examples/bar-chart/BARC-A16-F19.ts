import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A16-F19',
  title: 'Threshold lines',
  description: 'Lines at thresholds and band edges.',
  expectedBehavior: 'A dashed line marks 60.',
  code: '  encoding: { threshold: { value: 60 }, lines: true, legend: true },',
  props: { encoding: { threshold: { value: 60 }, lines: true, legend: true } },
});
