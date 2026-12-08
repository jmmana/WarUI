import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A01-F09',
  title: 'Plot padding',
  description: 'Extra room around the plot.',
  expectedBehavior: 'The plot is inset by 40px.',
  code: '  padding: 40, grid: true,',
  props: { padding: 40, grid: true },
});
