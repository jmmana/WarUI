import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A11-F16',
  title: 'Label truncation, tooltips and sticky edge labels',
  description: 'Long labels truncate with a tooltip; edge labels stay visible.',
  expectedBehavior: 'Truncated labels show their full text on hover.',
  code: '  categoryAxis: { labels: { truncate: true, tooltip: true, stickyEdges: true } }',
  props: {
    data: days,
    zoom: { enabled: true, visibleCategories: 10 },
    categoryAxis: {
      labels: {
        maxWidth: 40,
        truncate: true,
        tooltip: true,
        stickyEdges: true,
      },
    },
  },
});
