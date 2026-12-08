import { barChartExample, flows } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A02-F09',
  title: 'Diverging stacks',
  description: 'Negative values stack below zero.',
  expectedBehavior: 'Refunds hang under the axis.',
  code: "  data: flows, series: [{ key: 'sales' }, { key: 'refunds' }], stacked: true, stackTotals: true,",
  props: {
    data: flows,
    series: [{ key: 'sales' }, { key: 'refunds' }],
    stacked: true,
    stackTotals: true,
  },
});
