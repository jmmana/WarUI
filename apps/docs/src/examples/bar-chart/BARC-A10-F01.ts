import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A10-F01',
  title: 'Hover highlight',
  description: 'A fill and outline for the hovered bar.',
  expectedBehavior:
    'The hovered bar changes color and gets an outline; others stay.',
  code: "  hover: { dimOthers: false, fill: 'var(--war-color-warning)', stroke: 'var(--war-color-on-surface)' },",
  props: {
    hover: {
      dimOthers: false,
      fill: 'var(--war-color-warning)',
      stroke: 'var(--war-color-on-surface)',
    },
  },
});
