import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A10-F09',
  title: 'Single selection',
  description: 'Click selects one bar.',
  expectedBehavior: 'Click to select, click again to clear.',
  code: "  selectionMode: 'single', onEvent: 'war-selection-change',",
  props: { selectionMode: 'single', onEvent: 'war-selection-change' },
});
