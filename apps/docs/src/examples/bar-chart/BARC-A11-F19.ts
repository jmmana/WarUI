import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A11-F19',
  title: 'Keyboard zoom',
  description: 'Plus, minus, 0, PageUp and PageDown.',
  expectedBehavior: 'Focus a bar and press the keys.',
  code: "  data: days, zoom: { enabled: true }, onEvent: 'war-viewport-change',",
  props: {
    data: days,
    zoom: { enabled: true },
    onEvent: 'war-viewport-change',
  },
});
