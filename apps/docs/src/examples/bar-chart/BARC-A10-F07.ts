import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A10-F07',
  title: 'Context menu event',
  description: 'Handle right click on a bar.',
  expectedBehavior: 'Right-click a bar to see the event.',
  code: "  onEvent: 'war-bar-contextmenu',",
  props: { onEvent: 'war-bar-contextmenu' },
});
