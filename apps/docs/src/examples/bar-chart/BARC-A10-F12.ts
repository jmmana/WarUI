import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A10-F12',
  title: 'Range selection',
  description: 'Shift+click selects everything in between.',
  expectedBehavior:
    'Click January, then Shift+click April: four bars are selected.',
  code: "  selectionMode: 'multiple', interaction: { rangeSelect: true }, onEvent: 'war-selection-change',",
  props: {
    selectionMode: 'multiple',
    interaction: { rangeSelect: true },
    onEvent: 'war-selection-change',
  },
});
