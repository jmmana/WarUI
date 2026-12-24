import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A22-F03',
  title: 'CSV export',
  description: 'The processed data as CSV, and the data table as XLSX.',
  expectedBehavior:
    'Press CSV. Download XLSX saves the same rows with numbers kept as numbers.',
  code: "  exportOptions: { toolbar: ['csv'] }, onEvent: 'war-export-end', series: twoSeries,\n  await chart.exportXlsx()",
  props: {
    exportOptions: { toolbar: ['csv'] },
    onEvent: 'war-export-end',
    series: twoSeries,
    buttons: [['Download XLSX', (chart) => chart.exportXlsx()]],
  },
});
