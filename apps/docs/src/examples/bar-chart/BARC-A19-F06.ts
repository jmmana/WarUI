import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A19-F06',
  title: 'Responsive Legend Placement',
  description: 'The legend moves with the width.',
  expectedBehavior:
    'Wide charts keep it on the right; narrow ones move it to the bottom.',
  code: "  series: twoSeries, resizable: true, legend: { position: 'right', responsive: [{ maxWidth: 480, options: { position: 'bottom' } }] },",
  props: {
    series: twoSeries,
    resizable: true,
    legend: {
      position: 'right',
      responsive: [{ maxWidth: 480, options: { position: 'bottom' } }],
    },
  },
});
