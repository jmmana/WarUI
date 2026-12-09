import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A23-F11',
  title: 'Data Table Toggle',
  description: 'The table tool shows the data as a semantic table.',
  expectedBehavior:
    'A captioned table appears under the chart and disappears on the second press.',
  code: "  series: twoSeries, toolbar: { items: ['dataTable'] }, onEvent: 'war-data-table-toggle',",
  props: {
    series: twoSeries,
    toolbar: { items: ['dataTable'] },
    onEvent: 'war-data-table-toggle',
  },
});
