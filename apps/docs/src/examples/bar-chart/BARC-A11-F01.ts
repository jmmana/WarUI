import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A11-F01',
  title: 'Zoom and pan',
  description: 'Category zoom is opt-in.',
  expectedBehavior:
    'Press + and - or drag the plot; the event shows the old and new viewport.',
  code: "  data: days, zoom: { enabled: true, buttons: true }, onEvent: 'war-viewport-change',",
  props: {
    data: days,
    zoom: { enabled: true, buttons: true },
    onEvent: 'war-viewport-change',
  },
});
