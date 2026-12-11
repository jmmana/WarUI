import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A01-F02',
  title: 'Tuples of x and y',
  description: 'Each pair is [x, y]; x need not be evenly spaced.',
  expectedBehavior:
    'The chart reads x from the first and y from the second element.',
  code: '  data: [[1, 3], [4, 9], [9, 2]],',
  props: {
    data: [
      [1, 3],
      [4, 9],
      [9, 2],
      [15, 7],
    ],
    series: [],
    setup: (chart, target) => {},
  },
});
