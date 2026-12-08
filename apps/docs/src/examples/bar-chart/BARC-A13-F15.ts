import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A13-F15',
  title: 'Undo shortcuts and limit',
  description: 'Undo shortcuts and limit.',
  expectedBehavior:
    'Ctrl+Z, Ctrl+Shift+Z and Ctrl+Y work; only 3 steps are kept.',
  code: "  editing: { enabled: true, historyShortcuts: true, historyLimit: 3 }, onEvent: 'war-history-change',",
  props: {
    editing: { enabled: true, historyShortcuts: true, historyLimit: 3 },
    onEvent: 'war-history-change',
  },
});
