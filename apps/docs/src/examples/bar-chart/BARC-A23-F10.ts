import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A23-F10',
  title: 'Bar and Column Orientation Switch',
  description: 'One tool swaps columns and bars.',
  expectedBehavior:
    'The axes swap, the zoom window stays and the label names the next action.',
  code: "  data: days, toolbar: { items: ['zoomIn', 'orientation'] }, onEvent: 'war-orientation-change',",
  props: {
    data: days,
    toolbar: { items: ['zoomIn', 'orientation'] },
    onEvent: 'war-orientation-change',
  },
});
