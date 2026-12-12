import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F13',
  title: 'Threshold fill',
  description: 'One colour above a value, another below.',
  expectedBehavior: 'The fill colour flips at 90 000.',
  code: '  area: { threshold: { value: 90000, above: a, below: b } },',
  props: {
    series: [
      {
        yField: 'net',
        name: 'Net',
        area: {
          baseline: 90000,
          opacity: 0.5,
          threshold: {
            value: 90000,
            above: 'var(--war-color-success)',
            below: 'var(--war-color-danger)',
          },
        },
      },
    ],
    setup: (chart, target) => {},
  },
});
