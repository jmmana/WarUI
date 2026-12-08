import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A22-F19',
  title: 'Export events',
  description: 'Events around every export; cancel to block.',
  expectedBehavior: 'Block exports, then press CSV: nothing downloads.',
  code: "  exportOptions: { toolbar: ['csv'] }, onEvent: 'war-export-end', buttons: [['Block exports', (c) => c.addEventListener('war-export', (e) => e.preventDefault())]],",
  props: {
    exportOptions: { toolbar: ['csv'] },
    onEvent: 'war-export-end',
    buttons: [
      [
        'Block exports',
        (c) => c.addEventListener('war-export', (e) => e.preventDefault()),
      ],
    ],
  },
});
