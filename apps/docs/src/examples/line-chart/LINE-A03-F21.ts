import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F21',
  title: 'Segment callback',
  description: 'Style each segment from its end points.',
  expectedBehavior: 'Falling segments are dotted.',
  code: "  stroke: { segment: (a, b) => (b.value < a.value ? { dash: 'dotted' } : undefined) },",
  props: {
    series: [
      {
        yField: 'net',
        name: 'Net',
        stroke: {
          width: 3,
          segment: (a: { value: number }, b: { value: number }) =>
            b.value < a.value
              ? { dash: 'dotted' as const, color: 'var(--war-color-danger)' }
              : undefined,
        },
      },
    ],
    setup: (chart, target) => {},
  },
});
