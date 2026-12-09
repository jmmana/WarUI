import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A23-F07',
  title: 'Reset View Button',
  description: 'Reset restores only the aspects in `reset.scope`.',
  expectedBehavior:
    'Reset is disabled until something in scope changes; `war-view-reset` lists what it restored.',
  code: "  data: days, toolbar: { items: ['zoomIn', 'orientation', 'dataTable', 'reset'], reset: { scope: ['zoom', 'orientation', 'table'] } },\n  onEvent: 'war-view-reset',",
  props: {
    data: days,
    toolbar: {
      items: ['zoomIn', 'orientation', 'dataTable', 'reset'],
      reset: { scope: ['zoom', 'orientation', 'table'] },
    },
    onEvent: 'war-view-reset',
  },
});
