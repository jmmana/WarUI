import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A05-F07',
  title: 'Marker render callback',
  description: 'A callback returns a path or an image per point.',
  expectedBehavior: 'The last point gets a larger triangle.',
  code: "  markers: { render: (ctx) => ({ path: 'M0.5 0L1 1H0z' }) },",
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    markers: {
      size: 12,
      render: (ctx) =>
        ctx.index === 11 ? { path: 'M0.5 0L1 1H0z', size: 18 } : undefined,
    },
    setup: (chart, target) => {},
  },
});
