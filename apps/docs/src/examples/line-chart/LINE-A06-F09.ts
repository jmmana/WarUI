import { lineChartExample, note } from '../../lib/line-chart-example.js';
import { select, toggle } from '../../lib/line-chart-controls.js';

const start = Date.UTC(2024, 2, 1);
const day = Array.from({ length: 25 }, (_, i) => ({
  month: start + i * 3_600_000,
  net: 40 + ((i * 7) % 23),
}));

export default lineChartExample({
  featureId: 'LINE-A06-F09',
  title: 'Time zones',
  description: 'The same instants read on the clock of another zone.',
  expectedBehavior: 'The ticks move to that clock; the points stay.',
  code: `  xAxis: { type: 'time', timeZone: 'Asia/Kolkata', labels: { showTimeZone: true } }`,
  props: {
    data: day,
    series: [{ yField: 'net', name: 'Net' }],
    xAxis: { type: 'time', timeZone: 'UTC' },
    setup: (chart, target) => {
      const zones = [
        'UTC',
        'local',
        'America/New_York',
        'Asia/Kolkata',
        'Australia/Lord_Howe',
        'Pacific/Chatham',
      ];
      select(target, 'timeZone', zones, (zone) => chart.setTimeZone(zone));
      toggle(target, 'showTimeZone', false, (showTimeZone) => {
        chart.xAxis = { ...chart.xAxis, labels: { showTimeZone } };
      });
      note(
        target,
        `machine zone: ${new Intl.DateTimeFormat().resolvedOptions().timeZone}`,
      );
    },
  },
});
