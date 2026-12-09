import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A23-F14',
  title: 'Default Context Menu',
  description:
    '`contextMenu: true` gives a menu on right-click, long-press or Shift+F10.',
  expectedBehavior:
    'Right-click the plot to reset, rotate, show the table or export.',
  code: "  contextMenu: true, onEvent: 'war-context-menu-open',",
  props: {
    contextMenu: true,
    onEvent: 'war-context-menu-open',
  },
});
