import { barChartExample, months } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A05-F01',
  title: 'Automatic linear value axis',
  description: 'The domain starts at zero and ends on a round number.',
  expectedBehavior: 'Negative values extend the axis below zero.',
  code: '',
  props: {
    data: [...months, { month: 'May', sales: -25 }],
  },
});
