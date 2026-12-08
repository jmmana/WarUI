import { barChartExample, mixed } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A07-F05',
  title: 'Negative labels',
  description: 'Negative bars can use another position.',
  expectedBehavior: 'Negative labels are centred; positive ones are outside.',
  code: "  data: mixed, dataLabels: { negativePosition: 'center' },",
  props: { data: mixed, dataLabels: { negativePosition: 'center' } },
});
