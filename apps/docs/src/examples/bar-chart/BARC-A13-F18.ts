import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A13-F18',
  title: 'Keyboard reordering',
  description: 'Keyboard reordering.',
  expectedBehavior:
    'Focus a label, press Space, use arrows, press Space to drop.',
  code: "  editing: { enabled: true, reorderable: true, keyboardReorder: true }, onEvent: 'war-category-reorder',",
  props: {
    editing: { enabled: true, reorderable: true, keyboardReorder: true },
    onEvent: 'war-category-reorder',
  },
});
