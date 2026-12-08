import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A09-F14',
  title: 'Totals and percentages',
  description: 'Add total and shares.',
  expectedBehavior: 'The tooltip ends with Total.',
  code: "  series: twoSeries, stacked: true, tooltipMode: 'shared', tooltipOptions: { showTotal: true, totalLabel: 'Total', showPercent: true },",
  props: {
    series: twoSeries,
    stacked: true,
    tooltipMode: 'shared',
    tooltipOptions: { showTotal: true, totalLabel: 'Total', showPercent: true },
  },
});
