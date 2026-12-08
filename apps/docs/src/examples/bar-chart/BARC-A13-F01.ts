import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A13-F01',
  title: 'Drag a bar to edit',
  description: 'Drag a bar to edit.',
  expectedBehavior:
    'Drag the handle on top of a bar; the new value is reported.',
  code: "  editing: { enabled: true,  }, onEvent: 'war-data-change',",
  props: {
    editing: { enabled: true },
    onEvent: 'war-data-change',
  },
});
