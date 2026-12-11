import { lineChartExample, monthly } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A05-F08',
  title: 'Per-point marker in data',
  description: 'A datum carries its own marker object.',
  expectedBehavior: 'March is drawn large.',
  code: "  data: [{ month: 'Mar', net: 61000, marker: { size: 16 } }],",
  props: {
    data: monthly.map((r) =>
      r.month === 'Mar'
        ? { ...r, marker: { size: 16, fill: 'var(--war-color-danger)' } }
        : r,
    ),
    series: [{ yField: 'net', name: 'Net' }],
    setup: (chart, target) => {},
  },
});
