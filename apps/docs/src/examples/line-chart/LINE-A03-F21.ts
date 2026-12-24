import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F21',
  title: 'Segment callback',
  description:
    'Style each segment from its end points. The callback runs once per segment and only may set color, width and dash. With `composeStyles` it goes over the threshold and range styles, changing only what it returns. Budget: 10,000 segments draw within 2 seconds.',
  expectedBehavior: 'Falling segments are dotted.',
  code: "  stroke: { composeStyles: true, segment: (a, b) => (b.value < a.value ? { dash: 'dotted' } : undefined) },",
  props: {
    series: [
      {
        yField: 'net',
        name: 'Net',
        stroke: {
          width: 3,
          composeStyles: true,
          threshold: {
            value: 90000,
            above: 'var(--war-color-primary)',
            below: 'var(--war-color-success)',
          },
          ranges: [{ from: 9, to: 11, stroke: { width: 6 } }],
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
