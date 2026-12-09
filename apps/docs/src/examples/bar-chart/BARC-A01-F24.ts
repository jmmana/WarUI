import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A01-F24',
  title: 'Non-finite data',
  description: 'Invalid values become zero and raise war-data-warning.',
  expectedBehavior: 'The bad month is labelled 0.',
  code: "  data: [{ month: 'Jan', sales: 40 }, { month: 'Feb', sales: 'n/a' }], invalidValueMode: 'zero', showValues: true,",
  props: {
    data: [
      { month: 'Jan', sales: 40 },
      { month: 'Feb', sales: 'n/a' },
    ],
    invalidValueMode: 'zero',
    showValues: true,
  },
});
