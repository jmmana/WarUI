import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A11-F17',
  title: 'Value axis fit',
  description: 'The axis fits the visible bars, or stays fixed.',
  expectedBehavior:
    'Toggle the mode, then page: the ticks change only in auto fit.',
  code: "  data: days, zoom: { enabled: true, visibleCategories: 12, scrollbar: true }, buttons: [['Toggle auto fit', (c) => { c.zoom = { ...c.zoom, autoFitValue: c.zoom?.autoFitValue === false }; }]],",
  props: {
    data: days,
    zoom: { enabled: true, visibleCategories: 12, scrollbar: true },
    buttons: [
      [
        'Toggle auto fit',
        (c) => {
          c.zoom = { ...c.zoom, autoFitValue: c.zoom?.autoFitValue === false };
        },
      ],
    ],
  },
});
