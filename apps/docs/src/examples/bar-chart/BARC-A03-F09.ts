import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A03-F09',
  title: 'Missing value policy',
  description: 'Missing values become zero and are labelled.',
  expectedBehavior: 'Feb shows a 0 label.',
  code: "  data: [{ month: 'Jan', sales: 42 }, { month: 'Feb', sales: null }], nullPolicy: 'zero', showValues: true,",
  props: {
    data: [
      { month: 'Jan', sales: 42 },
      { month: 'Feb', sales: null },
    ],
    nullPolicy: 'zero',
    showValues: true,
  },
});
