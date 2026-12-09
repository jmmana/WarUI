import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A17-F20',
  title: 'Minimum pointer target size for thin bars',
  description: 'Whole category bands are the pointer target of thin bars.',
  expectedBehavior: 'Pointing anywhere in a column reaches its bar.',
  code: "  data: days, barRatio: 0.1, interaction: { hit: 'column' },",
  props: {
    data: days,
    barRatio: 0.1,
    interaction: { hit: 'column' },
  },
});
