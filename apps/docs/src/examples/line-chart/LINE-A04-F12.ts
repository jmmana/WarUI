import { lineChartExample, monthly } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F12',
  title: 'Fill between two series',
  description:
    'Fill from one line to another. A hidden target series makes the fill fall back to the baseline.',
  expectedBehavior: 'The area between net and cost is filled.',
  code: "  area: { fillTo: 'cost' },",
  props: {
    data: monthly.map((r, i) => ({
      ...r,
      lo: r.net * 0.85,
      hi: r.net * 1.15,
      sd: 4000 + i * 500,
      cost: r.cost ?? 40000,
    })),
    series: [
      {
        id: 'net',
        yField: 'net',
        name: 'Net',
        area: { fillTo: 'cost', opacity: 0.25 },
      },
      { id: 'cost', yField: 'cost', name: 'Cost' },
    ],
    setup: (chart, target) => {},
  },
});
