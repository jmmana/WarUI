import { button, lineChartExample } from '../../lib/line-chart-example.js';

/** Six hours of readings from an instant. */
const hours = (start: number) =>
  Array.from({ length: 6 }, (_, i) => ({
    month: start + i * 3_600_000,
    net: 40 + i * 3,
    cost: 20 + i,
  }));
const fall = hours(Date.UTC(2024, 9, 26, 23));
const spring = hours(Date.UTC(2024, 2, 30, 23));
const axis = {
  type: 'time',
  timeZone: 'Europe/Berlin',
  timeUnit: 'hour',
} as const;

export default lineChartExample({
  featureId: 'LINE-A06-F10',
  title: 'Daylight saving',
  description: 'The repeated hour has two labels; the skipped one has no tick.',
  expectedBehavior: 'Both 02:00 readings show, each with its offset.',
  code: `  xAxis: { type: 'time', timeZone: 'Europe/Berlin', dstLabelPolicy: 'offset' }`,
  props: {
    data: fall,
    xAxis: axis,
    setup: (chart, target) => {
      button(target, 'Fall back', () => {
        chart.data = fall;
      });
      button(target, 'Spring forward', () => {
        chart.data = spring;
      });
      for (const dstLabelPolicy of ['offset', 'suffix', 'none'] as const)
        button(target, dstLabelPolicy, () => {
          chart.xAxis = { ...axis, dstLabelPolicy };
        });
    },
  },
});
