import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A13-F06',
  title: 'Magnetic snap targets',
  description: 'Magnetic snap targets.',
  expectedBehavior: 'The bar sticks to 50, 75 and the grid lines.',
  code: "  editing: { enabled: true, snapTargets: [50, 75], snapToGridlines: true, snapThreshold: 10 }, grid: true, onEvent: 'war-snapped',",
  props: {
    editing: {
      enabled: true,
      snapTargets: [50, 75],
      snapToGridlines: true,
      snapThreshold: 10,
    },
    grid: true,
    onEvent: 'war-snapped',
  },
});
