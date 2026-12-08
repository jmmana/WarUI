import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A07-F13',
  title: 'Smart auto placement',
  description: 'Each label takes the first position that fits.',
  expectedBehavior:
    'Tall bars hold the value inside; short ones show it above.',
  code: "  data: [{ month: 'Jan', sales: 3 }, { month: 'Feb', sales: 78 }, { month: 'Mar', sales: 9 }, { month: 'Apr', sales: 93 }], dataLabels: { position: 'auto' },",
  props: {
    data: [
      { month: 'Jan', sales: 3 },
      { month: 'Feb', sales: 78 },
      { month: 'Mar', sales: 9 },
      { month: 'Apr', sales: 93 },
    ],
    dataLabels: { position: 'auto' },
  },
});
