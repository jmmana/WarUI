import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F18',
  title: 'Single threshold',
  description: 'Different colours above and below one value.',
  expectedBehavior: 'The colour flips exactly at 90 000.',
  code: '  stroke: { threshold: { value: 90000, above: a, below: b } },',
  props: {
    series: [
      {
        yField: 'net',
        name: 'Net',
        stroke: {
          width: 4,
          threshold: {
            value: 90000,
            above: 'var(--war-color-danger)',
            below: 'var(--war-color-primary)',
          },
        },
      },
    ],
    setup: (chart, target) => {},
  },
});
