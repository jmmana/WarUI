import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A11-F14',
  title: 'Controlled viewport',
  description: 'The chart only asks; the host applies the viewport.',
  expectedBehavior:
    'Press +: the event is logged and nothing moves until you press Apply.',
  code: "  data: days, zoom: { enabled: true, buttons: true, controlled: true }, viewport: { start: 0, end: 12 }, onEvent: 'war-viewport-change', buttons: [['Apply days 13 to 24', (c) => { c.viewport = { start: 12, end: 24 }; }]],",
  props: {
    data: days,
    zoom: { enabled: true, buttons: true, controlled: true },
    viewport: { start: 0, end: 12 },
    onEvent: 'war-viewport-change',
    buttons: [
      [
        'Apply days 13 to 24',
        (c) => {
          c.viewport = { start: 12, end: 24 };
        },
      ],
    ],
  },
});
