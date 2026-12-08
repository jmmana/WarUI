import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A11-F04',
  title: 'Drag to pan',
  description: 'Dragging moves the window without changing its span.',
  expectedBehavior: 'Drag the plot sideways.',
  code: "  data: days, zoom: { enabled: true, buttons: true, visibleCategories: 10, drag: 'pan' }, onEvent: 'war-viewport-change',",
  props: {
    data: days,
    zoom: { enabled: true, buttons: true, visibleCategories: 10, drag: 'pan' },
    onEvent: 'war-viewport-change',
  },
});
