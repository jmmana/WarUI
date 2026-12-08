import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A22-F27',
  title: 'Shareable state',
  description: 'Viewport, drill path and selection as JSON.',
  expectedBehavior: 'Zoom, save, reset, restore.',
  code: "  data: days, zoom: { enabled: true, buttons: true }, selectionMode: 'multiple', buttons: [['Save', (c) => { c.dataset.saved = JSON.stringify(c.getState()); }], ['Clear', (c) => { c.resetZoom(); c.clearSelection(); }], ['Restore', (c) => { void c.setState(JSON.parse(c.dataset.saved ?? '{}')); }]],",
  props: {
    data: days,
    zoom: { enabled: true, buttons: true },
    selectionMode: 'multiple',
    buttons: [
      [
        'Save',
        (c) => {
          c.dataset.saved = JSON.stringify(c.getState());
        },
      ],
      [
        'Clear',
        (c) => {
          c.resetZoom();
          c.clearSelection();
        },
      ],
      [
        'Restore',
        (c) => {
          void c.setState(JSON.parse(c.dataset.saved ?? '{}'));
        },
      ],
    ],
  },
});
