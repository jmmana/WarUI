import { lineChartExample } from '../../lib/line-chart-example.js';
import { select, toggle } from '../../lib/line-chart-controls.js';

const HOUR = 3_600_000;
/** The clock changes of 2024, in instants around them. */
const changes: Record<string, [spring: number, fall: number]> = {
  'Europe/Berlin': [Date.UTC(2024, 2, 30, 23), Date.UTC(2024, 9, 26, 23)],
  'America/New_York': [Date.UTC(2024, 2, 10, 5), Date.UTC(2024, 10, 3, 4)],
  'Australia/Lord_Howe': [Date.UTC(2024, 9, 5, 13), Date.UTC(2024, 3, 6, 13)],
  'Asia/Kolkata': [Date.UTC(2024, 2, 30, 23), Date.UTC(2024, 9, 26, 23)],
};
/** Six hours of readings from an instant. */
const hours = (from: number) =>
  Array.from({ length: 6 }, (_, i) => ({
    month: from + i * HOUR,
    net: 40 + i * 3,
  }));

export default lineChartExample({
  featureId: 'LINE-A06-F10',
  title: 'Daylight saving',
  description: 'The repeated hour has two labels; the skipped one has no tick.',
  expectedBehavior: 'Both 02:00 readings show, each with its offset.',
  code: `  xAxis: { type: 'time', timeZone: 'Europe/Berlin', dstLabelPolicy: 'offset' }`,
  props: {
    data: hours(changes['Europe/Berlin']![1]),
    series: [{ yField: 'net', name: 'Net' }],
    xAxis: { type: 'time', timeZone: 'Europe/Berlin', timeUnit: 'hour' },
    setup: (chart, target) => {
      let zone = 'Europe/Berlin';
      let way = 1;
      const draw = () => {
        chart.data = hours(changes[zone]![way]!);
        chart.xAxis = { ...chart.xAxis, timeZone: zone };
      };
      select(target, 'transition', ['fall back', 'spring forward'], (value) => {
        way = value === 'fall back' ? 1 : 0;
        draw();
      });
      select(target, 'timeZone', Object.keys(changes), (value) => {
        zone = value;
        draw();
      });
      select(
        target,
        'dstLabelPolicy',
        ['offset', 'suffix', 'none'],
        (value) => {
          chart.xAxis = {
            ...chart.xAxis,
            dstLabelPolicy: value as 'offset',
          };
        },
      );
      toggle(target, 'hour ticks', true, (isOn) => {
        chart.xAxis = { ...chart.xAxis, timeUnit: isOn ? 'hour' : 'auto' };
      });
    },
  },
});
