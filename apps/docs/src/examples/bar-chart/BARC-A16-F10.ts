import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A16-F10',
  title: 'Top N',
  description: 'The best bars are emphasised.',
  expectedBehavior: 'The two largest bars stay solid and outlined.',
  code: '  encoding: { top: { count: 2 }, legend: true },',
  props: { encoding: { top: { count: 2 }, legend: true } },
});
