import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A13-F19',
  title: 'Locked categories',
  description: 'Locked categories.',
  expectedBehavior: 'April stays last.',
  code: "  editing: { enabled: true, reorderable: true, locked: ['Apr'], canReorder: (category, to) => to !== 3 }, onEvent: 'war-reorder-rejected', buttons: [['Move Jan to end', (c) => c.moveCategory('Jan', 3)]],",
  props: {
    editing: {
      enabled: true,
      reorderable: true,
      locked: ['Apr'],
      canReorder: (category, to) => to !== 3,
    },
    onEvent: 'war-reorder-rejected',
    buttons: [['Move Jan to end', (c) => c.moveCategory('Jan', 3)]],
  },
});
