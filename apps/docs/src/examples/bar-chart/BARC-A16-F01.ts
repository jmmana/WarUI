import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A16-F01',
  title: 'Single threshold',
  description: 'Two colors split at one value.',
  expectedBehavior: 'Bars of 60 or more are green, the rest red.',
  code: '  encoding: { threshold: { value: 60 }, legend: true },',
  props: { encoding: { threshold: { value: 60 }, legend: true } },
});
