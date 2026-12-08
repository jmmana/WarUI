import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A13-F24',
  title: 'Axis while dragging',
  description: 'Axis while dragging.',
  expectedBehavior: 'Drag above the top: the axis grows with the bar.',
  code: "  editing: { enabled: true, dragAxisMode: 'expandLive', axisExpandStep: 50 },",
  props: {
    editing: { enabled: true, dragAxisMode: 'expandLive', axisExpandStep: 50 },
  },
});
