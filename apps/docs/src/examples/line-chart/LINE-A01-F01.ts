import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A01-F01',
  title: 'Flat array of numbers',
  description: 'The array index becomes the x value.',
  expectedBehavior: 'A single series is drawn from plain numbers.',
  code: '  data: [5, 7, 9, 6],',
  props: {
    data: [5, 7, 9, 6, 11, 8],
    series: [],
    categoryKey: 'index',
    valueKey: 'value',
    setup: (chart, target) => {},
  },
});
