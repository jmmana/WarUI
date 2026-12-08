import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A20-F15',
  title: 'Memoized data stage',
  description: 'Memoized data stage.',
  expectedBehavior: 'Styling changes reuse the cached data.',
  code: "  performance: { memoization: true }, buttons: [['Toggle grid', (c) => { c.grid = !c.grid; }], ['Invalidate', (c) => c.invalidate()], ['Show cache stats', (c) => { c.description = JSON.stringify(c.getPipelineStats()); c.label = c.description; c.dispatchEvent(new CustomEvent('war-demo', { detail: c.getPipelineStats() })); }]], onEvent: 'war-demo',",
  props: {
    performance: { memoization: true },
    buttons: [
      [
        'Toggle grid',
        (c) => {
          c.grid = !c.grid;
        },
      ],
      ['Invalidate', (c) => c.invalidate()],
      [
        'Show cache stats',
        (c) => {
          c.description = JSON.stringify(c.getPipelineStats());
          c.label = c.description;
          c.dispatchEvent(
            new CustomEvent('war-demo', { detail: c.getPipelineStats() }),
          );
        },
      ],
    ],
    onEvent: 'war-demo',
  },
});
