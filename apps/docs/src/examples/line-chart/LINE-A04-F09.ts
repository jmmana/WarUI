import {
  button,
  lineChartExample,
  monthly,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F09',
  title: 'Band with its line',
  description: 'A range linked to its mean line with linkedTo.',
  expectedBehavior: 'One legend entry shows or hides the line and its band.',
  code: "  { yField: 'net', noLine: true, linkedTo: 'mean', band: { low: 'lo', high: 'hi' } }",
  props: {
    data: monthly.map((r) => ({ ...r, lo: r.net * 0.85, hi: r.net * 1.15 })),
    series: [
      { id: 'mean', yField: 'net', name: 'Mean' },
      {
        id: 'range',
        yField: 'net',
        name: 'Range',
        noLine: true,
        linkedTo: 'mean',
        band: { low: 'lo', high: 'hi' },
      },
    ],
    setup: (chart, target) => {
      const change = (patch: object) => {
        chart.series = chart.series!.map((s) =>
          s.id === 'range' ? { ...s, ...patch } : s,
        );
      };
      button(target, 'Toggle linking', () => {
        const range = chart.series!.find((s) => s.id === 'range')!;
        change({ linkedTo: range.linkedTo ? undefined : 'mean' });
      });
      button(target, 'Toggle one legend entry', () => {
        const legend = chart.legend;
        const groupLinked =
          typeof legend === 'object' && legend.groupLinked === false;
        chart.legend = { groupLinked };
      });
      button(target, 'Toggle band opacity', () => {
        const range = chart.series!.find((s) => s.id === 'range')!;
        const band = range.band as { opacity?: number };
        change({
          band: { ...band, opacity: band.opacity === 0.4 ? 0.15 : 0.4 },
        });
      });
    },
  },
});
