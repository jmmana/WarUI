import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F20',
  title: 'Style by x range',
  description:
    'A dashed forecast section: the solid line is not drawn under it, and a later range wins over an earlier one. With `composeStyles`, a range without a colour keeps the colour of the threshold or gradient under it.',
  expectedBehavior: 'The last months are dashed.',
  code: "  stroke: { ranges: [{ from: 9, to: 11, stroke: { dash: 'dashed' } }] },",
  props: {
    series: [
      {
        yField: 'net',
        name: 'Net',
        stroke: {
          width: 3,
          ranges: [{ from: 9, to: 11, stroke: { dash: 'dashed', width: 3 } }],
        },
      },
    ],
    setup: (chart, target) => {},
  },
});
