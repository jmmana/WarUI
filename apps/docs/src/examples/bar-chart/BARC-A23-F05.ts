import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A23-F05',
  title: 'Box-Select Zoom Mode',
  description: 'The zoom-area tool turns dragging into a selection band.',
  expectedBehavior:
    'With the tool pressed, drag across bars to zoom to them; Escape cancels the drag.',
  code: "  data: days, toolbar: { items: ['zoomSelect', 'reset'] }, onEvent: 'war-viewport-change',",
  props: {
    data: days,
    toolbar: { items: ['zoomSelect', 'reset'] },
    onEvent: 'war-viewport-change',
  },
});
