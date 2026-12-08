import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A13-F27',
  title: 'Dirty tracking and revert',
  description: 'Dirty tracking and revert.',
  expectedBehavior: 'Changed bars show the original as a dashed mark.',
  code: "  editing: { enabled: true, trackChanges: true, showOriginalGhost: true }, onEvent: 'war-dirty-change', buttons: [['Revert', (c) => c.revertChanges()], ['Accept', (c) => c.acceptChanges()]],",
  props: {
    editing: { enabled: true, trackChanges: true, showOriginalGhost: true },
    onEvent: 'war-dirty-change',
    buttons: [
      ['Revert', (c) => c.revertChanges()],
      ['Accept', (c) => c.acceptChanges()],
    ],
  },
});
