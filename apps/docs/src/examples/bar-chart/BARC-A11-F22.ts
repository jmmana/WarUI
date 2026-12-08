import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A11-F22',
  title: 'View history',
  description: 'Go back and forward between views.',
  expectedBehavior: 'Zoom twice, then press the back and forward buttons.',
  code: "  data: days, zoom: { enabled: true, buttons: true }, onEvent: 'war-viewport-change',",
  props: {
    data: days,
    zoom: { enabled: true, buttons: true },
    onEvent: 'war-viewport-change',
  },
});
