import { barChartExample, longData } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A03-F21',
  title: 'Group-by aggregation',
  description: 'Sum raw records per category.',
  expectedBehavior: 'Each month shows the sum of its channels.',
  code: "  data: longData, valueKey: 'sales', aggregate: 'sum', showValues: true,",
  props: {
    data: longData,
    valueKey: 'sales',
    aggregate: 'sum',
    showValues: true,
  },
});
