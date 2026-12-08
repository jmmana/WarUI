import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A07-F14',
  title: 'Label collision handling',
  description: 'Colliding labels move up instead of overlapping.',
  expectedBehavior:
    'Narrow the frame: labels shift upwards so they never cover each other.',
  code: "  data: days.slice(0, 14), dataLabels: { collision: 'shift', template: ({ value }) => `${value} units` }, resizable: true,",
  props: {
    data: days.slice(0, 14),
    dataLabels: {
      collision: 'shift',
      template: ({ value }) => `${value} units`,
    },
    resizable: true,
  },
});
