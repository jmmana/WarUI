import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F13',
  title: 'Threshold fill',
  description: 'One colour above a value, another below.',
  expectedBehavior: 'The fill colour flips at 90 000.',
  code: "  area: { threshold: 90000 }, negativeStrokeColor: 'var(--war-color-danger)',",
  props: {
    series: [
      {
        yField: 'net',
        name: 'Net',
        area: {
          threshold: 90000,
          opacity: 0.5,
          positiveColor: 'var(--war-color-success)',
          negativeColor: 'var(--war-color-danger)',
        },
        negativeStrokeColor: 'var(--war-color-danger)',
      },
    ],
    setup: (chart, target) => {},
  },
});
