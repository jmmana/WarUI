import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A06-F14',
  title: 'Secondary axis lines, horizontal',
  description: 'Secondary axis lines, horizontal.',
  expectedBehavior: 'A line bound to a percent axis in a horizontal chart.',
  code: "  orientation: 'horizontal', valueAxes: [{ id: 'pct', min: 0, max: 100 }], referenceLines: [{ id: 'half', value: 50, axisId: 'pct', label: { text: '50%' } }],",
  props: {
    orientation: 'horizontal',
    valueAxes: [{ id: 'pct', min: 0, max: 100 }],
    referenceLines: [
      { id: 'half', value: 50, axisId: 'pct', label: { text: '50%' } },
    ],
  },
});
