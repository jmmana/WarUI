import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A05-F21',
  title: 'Combining highlights',
  description: 'A point can be first and minimum at once.',
  expectedBehavior: 'Each qualifying point gets one highlighted marker.',
  code: '  markers: { highlight: { first: true, last: true, min: true, max: true } },',
  props: {
    series: [
      {
        yField: 'net',
        name: 'Net',
        markers: {
          highlight: { first: true, last: true, min: true, max: true },
        },
      },
    ],
    setup: (chart, target) => {},
  },
});
