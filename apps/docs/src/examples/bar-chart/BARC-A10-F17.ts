import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A10-F17',
  title: 'Selection limits',
  description: 'Some bars cannot be selected and two is the maximum.',
  expectedBehavior:
    'January is disabled; a third selection replaces the oldest.',
  code: "  selectionMode: 'multiple', interaction: { isSelectable: (datum) => datum.month !== 'Jan', maxSelection: 2, onLimit: 'replaceOldest' }, onEvent: 'war-selection-change',",
  props: {
    selectionMode: 'multiple',
    interaction: {
      isSelectable: (datum) => datum.month !== 'Jan',
      maxSelection: 2,
      onLimit: 'replaceOldest',
    },
    onEvent: 'war-selection-change',
  },
});
