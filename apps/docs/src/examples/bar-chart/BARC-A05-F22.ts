import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A05-F22',
  title: 'Multiple axis breaks and break styles',
  description:
    'Two breaks, one removed with a zigzag and one compressed with a straight glyph.',
  expectedBehavior:
    'Breaks are sorted; the compressed range keeps a reduced slice of its length.',
  code: "  valueAxis: { breaks: [{ from: 100, to: 400, style: 'zigzag' }, { from: 600, to: 900, mode: 'compress', compressRatio: 0.2, style: 'straight' }] },",
  props: {
    experimental: true,
    data: [
      { month: 'Jan', sales: 40 },
      { month: 'Feb', sales: 500 },
      { month: 'Mar', sales: 1000 },
      { month: 'Apr', sales: 60 },
    ],
    valueAxis: {
      breaks: [
        { from: 100, to: 400, style: 'zigzag' },
        {
          from: 600,
          to: 900,
          mode: 'compress',
          compressRatio: 0.2,
          style: 'straight',
        },
      ],
    },
    grid: true,
  },
});
