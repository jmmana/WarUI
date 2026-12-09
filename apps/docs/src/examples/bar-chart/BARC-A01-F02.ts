import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A01-F02',
  title: 'Horizontal bar orientation',
  description: 'Lay the bars out sideways.',
  expectedBehavior: 'Categories run down the left edge.',
  code: "  orientation: 'horizontal',",
  props: {
    orientation: 'horizontal',
  },
});
