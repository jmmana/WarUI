import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A09-F16',
  title: 'Crosshair',
  description: 'A line marks the hovered category.',
  expectedBehavior: 'Hover a bar to see the line.',
  code: '  tooltipOptions: { crosshair: true },',
  props: { tooltipOptions: { crosshair: true } },
});
