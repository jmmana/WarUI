import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A07-F21',
  title: 'Zero and missing values',
  description: 'Missing values can say so and zeros can stay silent.',
  expectedBehavior:
    'February reads n/a on the baseline and March has no 0 label.',
  code: "  data: [{ month: 'Jan', sales: 42 }, { month: 'Feb', sales: null }, { month: 'Mar', sales: 0 }, { month: 'Apr', sales: 93 }], dataLabels: { showZero: false, nullText: 'n/a' },",
  props: {
    data: [
      { month: 'Jan', sales: 42 },
      { month: 'Feb', sales: null },
      { month: 'Mar', sales: 0 },
      { month: 'Apr', sales: 93 },
    ],
    dataLabels: { showZero: false, nullText: 'n/a' },
  },
});
