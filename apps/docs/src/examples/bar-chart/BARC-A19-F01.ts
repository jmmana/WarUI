import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A19-F01',
  title: 'Auto resize',
  description: 'The chart follows its container.',
  expectedBehavior: 'Drag the corner of the box; the width is reported.',
  code: "  resizable: true, onEvent: 'war-resize',",
  props: { resizable: true, onEvent: 'war-resize' },
});
