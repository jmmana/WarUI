import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A08-F20',
  title: 'Responsive legend',
  description: 'Position changes with the width.',
  expectedBehavior:
    'Wide: legend on the right. Narrow the frame below 500px: it moves to the bottom.',
  code: "  series: twoSeries, legend: { position: 'right', responsive: [{ maxWidth: 500, options: { position: 'bottom' } }] }, resizable: true,",
  props: {
    series: twoSeries,
    legend: {
      position: 'right',
      responsive: [{ maxWidth: 500, options: { position: 'bottom' } }],
    },
    resizable: true,
  },
});
