import { lineChartExample, monthly } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F10',
  title: 'Concentric bands',
  description: 'Several intervals around one estimate.',
  expectedBehavior: 'Two nested bands.',
  code: "  intervals: [{ lowKey: 'l95', highKey: 'h95', label: '95%' }],",
  props: {
    data: monthly.map((r, i) => ({
      ...r,
      lo: r.net * 0.85,
      hi: r.net * 1.15,
      l95: r.net - 9000 - i * 900,
      h95: r.net + 9000 + i * 900,
      l80: r.net - 6000 - i * 600,
      h80: r.net + 6000 + i * 600,
      l50: r.net - 3000 - i * 300,
      h50: r.net + 3000 + i * 300,
    })),
    series: [
      {
        yField: 'net',
        name: 'Estimate',
        intervals: [
          { lowKey: 'l95', highKey: 'h95', label: '95%' },
          { lowKey: 'l80', highKey: 'h80', label: '80%' },
          { lowKey: 'l50', highKey: 'h50', label: '50%' },
        ],
        intervalOpacityScale: [0.12, 0.45],
      },
    ],
    setup: (chart, target) => {},
  },
});
