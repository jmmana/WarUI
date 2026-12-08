import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A22-F07',
  title: 'File names',
  description: 'Template with title and date.',
  expectedBehavior: 'The file is named sales plus the date.',
  code: "  exportOptions: { toolbar: ['csv'], fileName: 'sales-{date}' }, onEvent: 'war-export-end',",
  props: {
    exportOptions: { toolbar: ['csv'], fileName: 'sales-{date}' },
    onEvent: 'war-export-end',
  },
});
