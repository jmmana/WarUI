import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A22-F06',
  title: 'Custom actions',
  description: 'Pick items and add your own.',
  expectedBehavior: 'Press Hello.',
  code: "  exportOptions: { toolbar: ['csv', { label: 'Hello', run: () => alert('Hello') }] },",
  props: {
    exportOptions: {
      toolbar: ['csv', { label: 'Hello', run: () => alert('Hello') }],
    },
  },
});
