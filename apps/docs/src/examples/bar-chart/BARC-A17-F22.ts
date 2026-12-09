import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A17-F22',
  title: 'Keyboard shortcut help dialog',
  description: '`?` opens a dialog with the keys.',
  expectedBehavior:
    'Focus moves into the dialog; Escape closes it and returns to the bar.',
  code: "  accessibility: { help: true, pageSize: 5 }, onEvent: 'war-keyboard-help-open',",
  props: {
    accessibility: { help: true, pageSize: 5 },
    onEvent: 'war-keyboard-help-open',
  },
});
