import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A22-F15',
  title: 'Export theme',
  description: 'Background independent of the page.',
  expectedBehavior: 'The SVG has a dark background.',
  code: "  exportOptions: { toolbar: ['svg', 'png'], background: '#111' }, onEvent: 'war-export-end',",
  props: {
    exportOptions: { toolbar: ['svg', 'png'], background: '#111' },
    onEvent: 'war-export-end',
  },
});
