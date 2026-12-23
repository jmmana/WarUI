import { button, lineChartExample } from '../../lib/line-chart-example.js';

const start = Date.UTC(2024, 2, 1);
const day = Array.from({ length: 25 }, (_, i) => ({
  month: start + i * 3_600_000,
  net: 40 + ((i * 7) % 23),
  cost: 20 + ((i * 5) % 13),
}));

export default lineChartExample({
  featureId: 'LINE-A06-F09',
  title: 'Time zones',
  description: 'The same instants read on the clock of another zone.',
  expectedBehavior: 'The ticks move to that clock; the points stay.',
  code: `  xAxis: { type: 'time', timeZone: 'Asia/Kolkata', labels: { showTimeZone: true } }`,
  props: {
    data: day,
    xAxis: { type: 'time' },
    setup: (chart, target) => {
      for (const zone of ['UTC', 'America/New_York', 'Asia/Kolkata'])
        button(target, zone, () => chart.setTimeZone(zone));
    },
  },
});
