import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A13-F14',
  title: 'Undo and redo',
  description: 'Undo and redo.',
  expectedBehavior: 'Edit a bar, then undo and redo it.',
  code: "  editing: { enabled: true, history: true }, onEvent: 'war-history-change', buttons: [['Undo', (c) => c.undo()], ['Redo', (c) => c.redo()]],",
  props: {
    editing: { enabled: true, history: true },
    onEvent: 'war-history-change',
    buttons: [
      ['Undo', (c) => c.undo()],
      ['Redo', (c) => c.redo()],
    ],
  },
});
