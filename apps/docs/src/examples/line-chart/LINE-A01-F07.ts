import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A01-F07',
  title: 'Times from text, epoch and Date',
  description: 'x values in several time formats become ISO dates.',
  expectedBehavior:
    'Epoch seconds, milliseconds and ISO text land on the right day.',
  code: "  dataOptions: { time: { unit: 'auto' } },",
  props: {
    data: [
      { t: '2024-03-01', v: 3 },
      { t: 1709337600000, v: 5 },
      { t: 1709424000, v: 4 },
      { t: new Date(Date.UTC(2024, 2, 4)), v: 8 },
    ],
    categoryKey: 't',
    series: [{ yField: 'v', name: 'Value' }],
    dataOptions: { time: { unit: 'auto' } },
    setup: (chart, target) => {},
  },
});
