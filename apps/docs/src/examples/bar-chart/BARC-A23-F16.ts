import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A23-F16',
  title: 'Target-Aware Context Menu',
  description: '`items` can be a function of the target.',
  expectedBehavior:
    'The header names the bar, and bars, axes and background get different items.',
  code: "  series: twoSeries, legend: true,\n  contextMenu: { items: (target) => [{ id: target.type, label: `Actions for ${target.type}` }] },\n  onEvent: 'war-context-menu-open',",
  props: {
    series: twoSeries,
    legend: true,
    contextMenu: {
      items: (target) => [
        { id: target.type, label: `Actions for ${target.type}` },
      ],
    },
    onEvent: 'war-context-menu-open',
  },
});
