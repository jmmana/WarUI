import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A01-F16',
  title: 'Minimum bar length',
  description: 'Tiny values stay visible.',
  expectedBehavior: 'The value 0.2 still shows a 6px bar.',
  code: "  data: [{ month: 'Jan', sales: 90 }, { month: 'Feb', sales: 0.2 }], minBarLength: 6,",
  props: {
    data: [
      { month: 'Jan', sales: 90 },
      { month: 'Feb', sales: 0.2 },
    ],
    minBarLength: 6,
  },
});
