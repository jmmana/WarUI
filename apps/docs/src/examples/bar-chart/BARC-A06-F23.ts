import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A06-F23',
  title: 'Create and edit notes',
  description: 'Create and edit notes.',
  expectedBehavior:
    'Click a bar to add a note; double-click it to edit, Delete removes it.',
  code: "  annotationMode: { enabled: true, allowDelete: true }, onEvent: 'war-annotation-create',",
  props: {
    annotationMode: { enabled: true, allowDelete: true },
    onEvent: 'war-annotation-create',
  },
});
