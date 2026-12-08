import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A13-F05',
  title: 'Step snapping',
  description: 'Step snapping.',
  expectedBehavior: 'Values move in steps of 5; hold Alt for free movement.',
  code: "  editing: { enabled: true, step: 5, snapModifierKey: 'alt', precision: 1 },",
  props: {
    editing: { enabled: true, step: 5, snapModifierKey: 'alt', precision: 1 },
  },
});
