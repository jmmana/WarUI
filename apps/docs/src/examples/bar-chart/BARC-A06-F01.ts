import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A06-F01',
  title: 'Value-axis grid lines',
  description: 'Add major grid lines.',
  expectedBehavior: 'A line marks every tick.',
  code: '  grid: true,',
  props: {
    grid: true,
  },
});
