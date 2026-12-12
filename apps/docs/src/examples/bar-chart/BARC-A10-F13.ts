import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A10-F13',
  title: 'Brush range selection by drag',
  description:
    'Drag across the plot to select every bar the rectangle touches.',
  expectedBehavior:
    'The brush rectangle follows the pointer; releasing selects the bars and brush-end lists their keys.',
  code: "  brush: { enabled: true, mode: 'x', live: true, minDragPx: 4 }, selectionMode: 'multiple',",
  props: {
    data: [
      { month: 'Jan', sales: 42 },
      { month: 'Feb', sales: 78 },
      { month: 'Mar', sales: 61 },
      { month: 'Apr', sales: 93 },
      { month: 'May', sales: 55 },
    ],
    brush: { enabled: true, mode: 'x', live: true, minDragPx: 4 },
    selectionMode: 'multiple',
    onEvent: 'war-brush-end',
  },
});
