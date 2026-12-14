import { barChartExample, button, note } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A29-F19',
  title: 'Resource limits against malicious input',
  description: 'Rows and labels beyond the limits are cut and reported.',
  expectedBehavior:
    'The chart keeps 50 bars, labels end with an ellipsis, a note lists the cuts.',
  code: "  limits: { maxDataPoints: 50, maxSeries: 4, maxLabelLength: 12, maxTemplateLength: 500 },\n  chart.addEventListener('war-limit-exceeded', (e) => report(e.detail.limits));",
  props: {
    limits: { maxDataPoints: 50, maxSeries: 4, maxLabelLength: 12 },
    setup(chart, target) {
      const out = note(target, 'No limit hit.');
      chart.addEventListener('war-limit-exceeded', (event) =>
        out(
          `Truncated: ${(
            event as CustomEvent<{
              limits: { limit: string; max: number; actual: number }[];
            }>
          ).detail.limits
            .map((l) => `${l.limit} ${l.actual} > ${l.max}`)
            .join('; ')}`,
        ),
      );
      button(target, 'Generate 100000 rows', () => {
        chart.data = Array.from({ length: 100000 }, (_, i) => ({
          month: `Category-${i}-${'x'.repeat(40)}`,
          sales: (i * 37) % 90,
        }));
      });
    },
  },
});
