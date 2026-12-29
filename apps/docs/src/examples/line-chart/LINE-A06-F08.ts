import { lineChartExample } from '../../lib/line-chart-example.js';
import { select } from '../../lib/line-chart-controls.js';

const start = Date.UTC(2024, 2, 1);
const spans = {
  '1 minute': 60_000,
  '1 hour': 3_600_000,
  '1 day': 86_400_000,
  '1 month': 30 * 86_400_000,
  '5 years': 5 * 365 * 86_400_000,
};
const units = ['second', 'minute', 'hour', 'day', 'month', 'year'] as const;
const formats = {
  Date: (at: number) => new Date(at),
  ISO: (at: number) => new Date(at).toISOString(),
  epoch: (at: number) => at,
};
/** 60 readings over a span, its instants written one way. */
const readings = (span: number, write: (at: number) => unknown) =>
  Array.from({ length: 60 }, (_, i) => ({
    month: write(start + (i * span) / 59),
    net: Math.round(50 + 30 * Math.sin(i / 6)),
  }));

export default lineChartExample({
  featureId: 'LINE-A06-F08',
  title: 'Time axis',
  description: 'The unit of the ticks follows the span and the width.',
  expectedBehavior:
    'Ticks fall on calendar boundaries: minutes, days, months or years.',
  code: `  xAxis: { type: 'time', timeUnit: 'auto' }`,
  props: {
    data: readings(spans['1 month'], formats.epoch),
    series: [{ yField: 'net', name: 'Net' }],
    xAxis: { type: 'time' },
    setup: (chart, target) => {
      let span = spans['1 month'];
      let write: (at: number) => unknown = formats.epoch;
      const draw = () => {
        chart.data = readings(span, write);
      };
      select(target, 'visible span', Object.keys(spans), (name) => {
        span = spans[name as keyof typeof spans];
        draw();
      }).value = '1 month';
      select(target, 'timeUnit', ['auto', ...units], (value) => {
        chart.xAxis = { ...chart.xAxis, timeUnit: value as 'auto' };
      });
      select(target, 'minUnit', ['', ...units], (value) => {
        const { minUnit: _, ...rest } = chart.xAxis ?? {};
        chart.xAxis = value ? { ...rest, minUnit: value as 'day' } : rest;
      });
      select(target, 'input format', ['epoch', 'Date', 'ISO'], (name) => {
        write = formats[name as keyof typeof formats];
        draw();
      });
    },
  },
});
