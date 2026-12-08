import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A11-F05',
  title: 'Brush to zoom',
  description: 'Drag a selection to zoom into it.',
  expectedBehavior:
    'Drag across some bars; they fill the chart. Escape cancels.',
  code: "  data: days, zoom: { enabled: true, buttons: true, drag: 'brush' }, onEvent: 'war-viewport-change',",
  props: {
    data: days,
    zoom: { enabled: true, buttons: true, drag: 'brush' },
    onEvent: 'war-viewport-change',
  },
});
