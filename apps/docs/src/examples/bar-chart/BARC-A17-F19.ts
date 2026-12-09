import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A17-F19',
  title: 'Bar activation and selection semantics',
  description: 'Bars can be activated and selected from the keyboard.',
  expectedBehavior:
    'Space toggles the focused bar; Shift+Arrow extends the selection.',
  code: "  selectionMode: 'multiple', accessibility: {}, onEvent: 'war-selection-change',",
  props: {
    selectionMode: 'multiple',
    accessibility: {},
    onEvent: 'war-selection-change',
  },
});
