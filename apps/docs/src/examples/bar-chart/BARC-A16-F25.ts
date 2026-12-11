import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A16-F25',
  title: 'Large-dataset encoding performance',
  description:
    'styleMemoKey skips the style callback for unchanged datums; encodingStats reports the cost.',
  expectedBehavior:
    'The stats panel shows callback calls and style time; changing the threshold reuses memoised styles.',
  code: '  styleMemoKey: (d) => d.month, encoding: { style: (d, ctx) => ... }, // chart.encodingStats',
  props: {
    data: Array.from({ length: 5000 }, (_, i) => ({
      month: `m${i}`,
      sales: (i * 37) % 100,
    })),
    styleMemoKey: (d: { month: string }) => d.month,
    encoding: {
      style: (_d: unknown, ctx: { value: number }) =>
        ctx.value > 80 ? { opacity: 0.6 } : undefined,
    },
    setup(chart: HTMLElement & { encodingStats: object }, target: HTMLElement) {
      const out = target.ownerDocument.createElement('pre');
      out.textContent = JSON.stringify(chart.encodingStats, null, 2);
      target.append(out);
    },
  },
});
