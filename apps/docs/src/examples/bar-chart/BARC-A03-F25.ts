import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A03-F25',
  title: 'Data table',
  description: 'The processed data as a table.',
  expectedBehavior: 'A table below the chart lists the sorted rows.',
  code: "  sort: { by: 'value' }, showDataTable: true,",
  props: { sort: { by: 'value' }, showDataTable: true },
});
