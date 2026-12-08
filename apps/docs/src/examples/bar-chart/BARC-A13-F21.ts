import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A13-F21',
  title: 'Bulk drag',
  description: 'Bulk drag.',
  expectedBehavior:
    'Select bars with Ctrl-click, then drag one: all move by the same percent.',
  code: "  editing: { enabled: true, bulkEditMode: 'percent' }, selectionMode: 'multiple', onEvent: 'war-data-change',",
  props: {
    editing: { enabled: true, bulkEditMode: 'percent' },
    selectionMode: 'multiple',
    onEvent: 'war-data-change',
  },
});
