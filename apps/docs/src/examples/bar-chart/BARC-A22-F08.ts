import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A22-F08',
  title: 'Image options',
  description: 'Scale and background.',
  expectedBehavior: 'The PNG is three times larger on a white background.',
  code: "  exportOptions: { toolbar: ['png'], scale: 3, background: 'white' }, onEvent: 'war-export-end',",
  props: {
    exportOptions: { toolbar: ['png'], scale: 3, background: 'white' },
    onEvent: 'war-export-end',
  },
});
