import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A22-F18',
  title: 'Export scope',
  description: 'Only the zoomed window, or all.',
  expectedBehavior: 'Zoom, then export: only visible days are written.',
  code: "  exportOptions: { toolbar: ['csv'], scope: 'visible' }, onEvent: 'war-export-end', data: days, zoom: { enabled: true, buttons: true, visibleCategories: 8 },",
  props: {
    exportOptions: { toolbar: ['csv'], scope: 'visible' },
    onEvent: 'war-export-end',
    data: days,
    zoom: { enabled: true, buttons: true, visibleCategories: 8 },
  },
});
