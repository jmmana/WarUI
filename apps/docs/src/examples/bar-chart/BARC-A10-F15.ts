import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A10-F15',
  title: 'Selection methods',
  description: 'select, deselect and clearSelection.',
  expectedBehavior: 'Use the buttons to drive the selection.',
  code: "  selectionMode: 'multiple', actions: [['Select Feb', 'select', 'Feb|Value'], ['Clear', 'clearSelection']],",
  props: {
    selectionMode: 'multiple',
    actions: [
      ['Select Feb', 'select', 'Feb|Value'],
      ['Clear', 'clearSelection'],
    ],
  },
});
