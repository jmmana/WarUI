import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A16-F05',
  title: 'Sequential scale',
  description: 'Color grows with the value.',
  expectedBehavior: 'The largest bar is the strongest shade.',
  code: "  encoding: { scale: { type: 'sequential' }, legend: true },",
  props: { encoding: { scale: { type: 'sequential' }, legend: true } },
});
