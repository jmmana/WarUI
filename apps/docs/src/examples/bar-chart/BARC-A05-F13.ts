import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A05-F13',
  title: 'Logarithmic scale',
  description: 'Powers of ten.',
  expectedBehavior: '1, 10, 100 and 1000 are evenly spaced.',
  code: "  data: [{ month: 'Jan', sales: 3 }, { month: 'Feb', sales: 40 }, { month: 'Mar', sales: 900 }], valueAxis: { type: 'log' }, grid: true,",
  props: {
    data: [
      { month: 'Jan', sales: 3 },
      { month: 'Feb', sales: 40 },
      { month: 'Mar', sales: 900 },
    ],
    valueAxis: { type: 'log' },
    grid: true,
  },
});
