import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A16-F21',
  title: 'Stacked ranking',
  description: 'Rank whole stacks.',
  expectedBehavior: 'The stack with the largest total is kept solid.',
  code: '  encoding: { top: { count: 1 }, rankStacks: true, legend: true }, series: twoSeries, stacked: true,',
  props: {
    encoding: { top: { count: 1 }, rankStacks: true, legend: true },
    series: twoSeries,
    stacked: true,
  },
});
