import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A10-F24',
  title: 'Cross filter',
  description: 'Selections are published as a filter.',
  expectedBehavior: 'Select months: a field and its values appear below.',
  code: "  selectionMode: 'multiple', interaction: { crossFilter: { field: 'month' } }, onEvent: 'war-cross-filter',",
  props: {
    selectionMode: 'multiple',
    interaction: { crossFilter: { field: 'month' } },
    onEvent: 'war-cross-filter',
  },
});
