import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A22-F16',
  title: 'Titles and captions',
  description: 'Text that exists only in the file.',
  expectedBehavior: 'The downloaded image has both.',
  code: "  exportOptions: { toolbar: ['png'], title: 'Quarterly sales', caption: 'Source: ledger' }, onEvent: 'war-export-end',",
  props: {
    exportOptions: {
      toolbar: ['png'],
      title: 'Quarterly sales',
      caption: 'Source: ledger',
    },
    onEvent: 'war-export-end',
  },
});
