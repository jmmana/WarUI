import { barChartExample, months } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A03-F01',
  title: 'Bind an array of objects',
  description: 'Pass records straight to data.',
  expectedBehavior: 'Each record becomes one category.',
  code: '  data: months,',
});
