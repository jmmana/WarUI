import {
  button,
  lineChartExample,
  monthly,
  note,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F17',
  title: 'Band values in the tooltip',
  description: 'Hover or use the arrow keys to read every interval.',
  expectedBehavior: 'The tooltip shows the value and each band.',
  code: '  tooltip: { showIntervals: true },',
  props: {
    data: monthly.map((r) => ({
      ...r,
      lo80: r.net * 0.9,
      hi80: r.net * 1.1,
      lo95: r.net * 0.8,
      hi95: r.net * 1.2,
    })),
    series: [
      {
        yField: 'net',
        name: 'Net',
        band: [
          { low: 'lo80', high: 'hi80' },
          { low: 'lo95', high: 'hi95' },
        ],
      },
    ],
    setup: (chart, target) => {
      const say = note(target);
      chart.tooltip = { showIntervals: true };
      chart.addEventListener('war-band-hover', (event) => {
        const { x, low, high } = (
          event as CustomEvent<{ x: string; low: number; high: number }>
        ).detail;
        say(`${x}: ${Math.round(low)} to ${Math.round(high)}`);
      });
      button(target, 'Toggle crosshair', () => {
        chart.crosshair = { enabled: chart.crosshair?.enabled === false };
      });
      button(target, 'Toggle interval rows', () => {
        const showIntervals = !chart.tooltip?.showIntervals;
        chart.tooltip = { ...chart.tooltip, showIntervals };
      });
      button(target, 'Toggle custom format', () => {
        const bandFormat = chart.tooltip?.bandFormat
          ? undefined
          : (band: { x: string; intervals: unknown[] }) =>
              `${band.x}: ${band.intervals.length} intervals`;
        chart.tooltip = { ...chart.tooltip, bandFormat };
      });
    },
  },
});
