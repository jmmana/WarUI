import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A13-F17',
  title: 'Drag to reorder',
  description: 'Drag to reorder.',
  expectedBehavior: 'Drag a month label to another position.',
  code: "  editing: { enabled: true, reorderable: true }, onEvent: 'war-category-reorder',",
  props: {
    editing: { enabled: true, reorderable: true },
    onEvent: 'war-category-reorder',
  },
});
