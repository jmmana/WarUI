import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A07-F04',
  title: 'Orientation-aware placement',
  description: 'Horizontal bars align their labels along the bar.',
  expectedBehavior: 'Labels stay upright: inside the end, right aligned.',
  code: "  orientation: 'horizontal', dataLabels: { position: 'inside-end' },",
  props: {
    orientation: 'horizontal',
    dataLabels: { position: 'inside-end' },
  },
});
