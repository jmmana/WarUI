import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A15-F10',
  title: 'Color rules',
  description: 'Color bars by value.',
  expectedBehavior: 'Low months are danger, high ones success.',
  code: "  colorRules: [{ op: 'lt', value: 50, color: 'var(--war-color-danger)' }, { op: 'gte', value: 75, color: 'var(--war-color-success)' }],",
  props: {
    colorRules: [
      { op: 'lt', value: 50, color: 'var(--war-color-danger)' },
      { op: 'gte', value: 75, color: 'var(--war-color-success)' },
    ],
  },
});
