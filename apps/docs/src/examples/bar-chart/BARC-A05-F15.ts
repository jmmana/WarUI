import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A05-F15',
  title: 'Time and duration value scale',
  description:
    'Floating bars over three months on a time axis with month ticks in UTC.',
  expectedBehavior:
    'Ticks fall on month boundaries; dates, epoch milliseconds and ISO strings are accepted.',
  code: "  orientation: 'horizontal', valueAxis: { type: 'time', timeInterval: 'month', timeZone: 'UTC' }, series: [{ key: 'end', valueStart: 'start', valueEnd: 'end' }],",
  props: {
    data: [
      { task: 'Plan', start: '2024-01-10', end: '2024-02-15' },
      { task: 'Build', start: '2024-02-01', end: '2024-04-01' },
      { task: 'Launch', start: '2024-03-15', end: '2024-04-20' },
    ],
    categoryKey: 'task',
    series: [
      { key: 'end', label: 'Span', valueStart: 'start', valueEnd: 'end' },
    ],
    orientation: 'horizontal',
    valueAxis: { type: 'time', timeInterval: 'month', timeZone: 'UTC' },
    experimental: true,
  },
});
