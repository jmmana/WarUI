import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A18-F19',
  title: 'Automatic direction',
  description:
    'Each label detects its direction; textDirection auto follows the locale.',
  expectedBehavior: 'Switch to Hebrew: the chart mirrors.',
  code: "  textDirection: 'auto', buttons: [['he-IL', (c) => { c.locale = 'he-IL'; }], ['en-US', (c) => { c.locale = 'en-US'; }]],",
  props: {
    textDirection: 'auto',
    buttons: [
      [
        'he-IL',
        (c) => {
          c.locale = 'he-IL';
        },
      ],
      [
        'en-US',
        (c) => {
          c.locale = 'en-US';
        },
      ],
    ],
  },
});
