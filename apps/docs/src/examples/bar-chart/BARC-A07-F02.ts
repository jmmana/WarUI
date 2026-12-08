import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A07-F02',
  title: 'Label position',
  description: 'Choose where labels sit.',
  expectedBehavior: 'Labels sit inside the bar ends.',
  code: "  dataLabels: { position: 'inside-end' },",
  props: { dataLabels: { position: 'inside-end' } },
});
