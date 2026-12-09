import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A11-F27',
  title: 'Persist the viewport',
  description: 'The viewport is a plain object you can store.',
  expectedBehavior: 'Zoom, save, reset, then restore.',
  code: "  data: days, zoom: { enabled: true, buttons: true }, buttons: [['Save', (c) => { c.dataset.saved = JSON.stringify(c.getViewport()); }], ['Restore', (c) => c.setViewport(JSON.parse(c.dataset.saved ?? '{\"start\":0,\"end\":36}'))]],",
  props: {
    data: days,
    zoom: { enabled: true, buttons: true },
    buttons: [
      [
        'Save',
        (c) => {
          c.dataset.saved = JSON.stringify(c.getViewport());
        },
      ],
      [
        'Restore',
        (c) =>
          c.setViewport(JSON.parse(c.dataset.saved ?? '{"start":0,"end":36}')),
      ],
    ],
  },
});
