import { button, lineChartExample } from '../../lib/line-chart-example.js';

const HOUR = 3_600_000;
const start = Date.UTC(2024, 2, 1);
/** Readings every `step` milliseconds. */
const readings = (step: number) =>
  Array.from({ length: 60 }, (_, i) => ({
    month: start + i * step,
    net: Math.round(50 + 30 * Math.sin(i / 6)),
    cost: Math.round(30 + 10 * Math.cos(i / 9)),
  }));

export default lineChartExample({
  featureId: 'LINE-A06-F08',
  title: 'Time axis',
  description: 'The unit of the ticks follows the span and the width.',
  expectedBehavior:
    'Ticks fall on calendar boundaries: minutes, days, months or years.',
  code: `  xAxis: { type: 'time' }`,
  props: {
    data: readings(12 * HOUR),
    xAxis: { type: 'time' },
    setup: (chart, target) => {
      const spans = { minute: 1000, day: HOUR / 2.5, year: 6 * 24 * HOUR };
      for (const [name, step] of Object.entries(spans))
        button(target, `One ${name}`, () => {
          chart.data = readings(step);
        });
    },
  },
});
