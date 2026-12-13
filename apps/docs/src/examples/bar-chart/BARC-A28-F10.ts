import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A28-F10',
  title: 'Visual regression test matrix',
  description:
    'Orientation, stack mode, theme, density and direction form the baseline matrix.',
  expectedBehavior: 'Each combination renders deterministically.',
  code: "  layout: 'grouped', // one cell of the matrix",
  props: {
    data: [
      { month: 'Jan', q1: 20, q2: 12 },
      { month: 'Feb', q1: 25, q2: 18 },
    ],
    categoryKey: 'month',
    valueKey: 'q1',
  },
});
