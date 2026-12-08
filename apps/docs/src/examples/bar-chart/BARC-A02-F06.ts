import { barChartExample, budget } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A02-F06',
  title: 'Independent stack groups',
  description: 'Two stacks per category.',
  expectedBehavior: 'Sales and costs stack together; budget stands apart.',
  code: "  data: budget, series: [{ key: 'sales', stack: 'a' }, { key: 'costs', stack: 'a' }, { key: 'budget', stack: 'b' }], stacked: true, legend: true,",
  props: {
    data: budget,
    series: [
      { key: 'sales', stack: 'a' },
      { key: 'costs', stack: 'a' },
      { key: 'budget', stack: 'b' },
    ],
    stacked: true,
    legend: true,
  },
});
