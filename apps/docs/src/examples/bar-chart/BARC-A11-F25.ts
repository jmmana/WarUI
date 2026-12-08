import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A11-F25',
  title: 'Synchronized zoom',
  description: 'Listen to one chart and set the other.',
  expectedBehavior: 'Press +: the event drives a second chart appended below.',
  code: "  data: days, zoom: { enabled: true, buttons: true }, buttons: [['Add synced chart', (c) => { const two = c.cloneNode() as typeof c; Object.assign(two, { data: c.data, categoryKey: c.categoryKey, valueKey: 'costs', zoom: { enabled: true } }); c.after(two); c.addEventListener('war-viewport-change', () => { two.viewport = c.getViewport(); }); }]],",
  props: {
    data: days,
    zoom: { enabled: true, buttons: true },
    buttons: [
      [
        'Add synced chart',
        (c) => {
          const two = c.cloneNode() as typeof c;
          Object.assign(two, {
            data: c.data,
            categoryKey: c.categoryKey,
            valueKey: 'costs',
            zoom: { enabled: true },
          });
          c.after(two);
          c.addEventListener('war-viewport-change', () => {
            two.viewport = c.getViewport();
          });
        },
      ],
    ],
  },
});
