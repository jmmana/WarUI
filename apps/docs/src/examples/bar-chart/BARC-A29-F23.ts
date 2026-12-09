import { barChartExample, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A29-F23',
  title: 'Clipboard Copy With User Gesture and Plain Text',
  description: 'Copy the data as plain text on a click.',
  expectedBehavior:
    'The clipboard gets tab-separated text; the browser may ask first.',
  code: "  onEvent: 'war-export-end',\n  setup: (chart, target) => button(target, 'Copy data', () => chart.exportChart('copy-data')),",
  props: {
    onEvent: 'war-export-end',
    setup: (chart, target) =>
      button(target, 'Copy data', () => chart.exportChart('copy-data')),
  },
});
