import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A07-F01',
  title: 'Value labels',
  description: 'Print the value on each bar.',
  expectedBehavior: 'Numbers sit above the columns.',
  code: '  showValues: true,',
  props: {
    showValues: true,
  },
});
