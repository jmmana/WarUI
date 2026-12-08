import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A13-F10',
  title: 'Edit lifecycle and Escape',
  description: 'Edit lifecycle and Escape.',
  expectedBehavior: 'Drag and press Escape to restore the value.',
  code: "  editing: { enabled: true,  }, onEvent: 'war-edit-cancel',",
  props: {
    editing: { enabled: true },
    onEvent: 'war-edit-cancel',
  },
});
