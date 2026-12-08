import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A09-F28',
  title: 'Tooltip theming',
  description: 'The tooltip part and tokens restyle it.',
  expectedBehavior:
    'The band is tinted with the primary color and forced colors keep a border.',
  code: "  tooltipOptions: { band: true }, style: { '--war-highlight-fill': 'var(--war-color-primary)' },",
  props: {
    tooltipOptions: { band: true },
    style: { '--war-highlight-fill': 'var(--war-color-primary)' },
  },
});
