import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A10-F10',
  title: 'Selected styling',
  description: 'Selected bars are outlined and the rest fade.',
  expectedBehavior: 'Click a bar: it gets an outline and the others dim.',
  code: "  selectionMode: 'multiple', hover: { dimOpacity: 0.3 }, style: { '--war-bar-selected-stroke': 'var(--war-color-warning)' },",
  props: {
    selectionMode: 'multiple',
    hover: { dimOpacity: 0.3 },
    style: { '--war-bar-selected-stroke': 'var(--war-color-warning)' },
  },
});
