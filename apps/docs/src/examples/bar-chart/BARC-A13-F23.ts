import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A13-F23',
  title: 'Touch editing',
  description: 'Touch editing.',
  expectedBehavior: 'On touch, hold for half a second before dragging.',
  code: "  editing: { enabled: true, touchActivation: 'longPress', longPressDelay: 500, touchHitSlop: 16 },",
  props: {
    editing: {
      enabled: true,
      touchActivation: 'longPress',
      longPressDelay: 500,
      touchHitSlop: 16,
    },
  },
});
