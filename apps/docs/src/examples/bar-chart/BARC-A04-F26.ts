import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A04-F26',
  title: 'Accessible axis summary',
  description:
    'Screen readers get the axis range, and the data table mirrors it.',
  expectedBehavior:
    'The table lists the months in axis order; the hidden summary names the first and last.',
  code: "  categoryAxis: { title: 'Month' }, showDataTable: true,",
  props: {
    categoryAxis: { title: 'Month' },
    showDataTable: true,
  },
});
