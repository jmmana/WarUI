import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A02-F11',
  title: 'Waterfall bars',
  description: 'Each bar floats from the running total of the step before.',
  expectedBehavior: 'Rises and falls start where the last bar ended.',
  code: "  data: steps, layout: 'waterfall', waterfall: { increaseColor: 'green', decreaseColor: 'red' },",
  props: {
    data: [
      { month: 'Opening', sales: 100 },
      { month: 'Revenue', sales: 60 },
      { month: 'Costs', sales: -35 },
      { month: 'Tax', sales: -12 },
      { month: 'Grants', sales: 20 },
    ],
    layout: 'waterfall',
    waterfall: {},
  },
});
