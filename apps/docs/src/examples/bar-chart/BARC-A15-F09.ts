import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A15-F09',
  title: 'Per-bar color override',
  description: 'Color single bars.',
  expectedBehavior: 'Months under 70 use the danger color.',
  code: "  barColor: (d) => (d.sales < 70 ? 'var(--war-color-danger)' : undefined),",
  props: {
    barColor: (d: unknown) =>
      (d as { sales: number }).sales < 70
        ? 'var(--war-color-danger)'
        : undefined,
  },
});
