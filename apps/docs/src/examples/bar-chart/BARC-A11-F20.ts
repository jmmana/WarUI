import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A11-F20',
  title: 'Zoom buttons',
  description: 'Zoom in, zoom out, history and reset buttons.',
  expectedBehavior: 'Use the buttons above the chart.',
  code: '  data: days, zoom: { enabled: true, buttons: true },',
  props: { data: days, zoom: { enabled: true, buttons: true } },
});
