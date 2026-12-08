import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A13-F02',
  title: 'Drag handle and states',
  description: 'Drag handle and states.',
  expectedBehavior: 'Large grab handles show which bars can change.',
  code: "  editing: { enabled: true, dragHandleSize: 22 }, style: { '--war-bar-handle-color': 'var(--war-color-primary)' },",
  props: {
    editing: { enabled: true, dragHandleSize: 22 },
    style: { '--war-bar-handle-color': 'var(--war-color-primary)' },
  },
});
