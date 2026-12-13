import { lineChartExample, monthly } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F10',
  title: 'Concentric bands',
  description: 'Several intervals around one estimate.',
  expectedBehavior: 'Two nested bands.',
  code: "  band: [{ spread: 'sd', k: 2 }, { spread: 'sd', k: 1 }],",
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
        yField: 'net',
        name: 'Estimate',
        band: [
          { spread: 'sd', k: 2, opacity: 0.1 },
          { spread: 'sd', k: 1, opacity: 0.2 },
        ],
      },
    ],
    setup: (chart, target) => {},
  },
});
