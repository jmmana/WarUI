import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A11-F15',
  title: 'Readable category labels while zoomed',
  description: 'Label strategies keep labels legible at any zoom level.',
  expectedBehavior: 'Labels rotate, wrap or thin out as you zoom.',
  code: "  categoryAxis: { labels: { strategies: ['rotate','skip'], maxRotation: 45 } }",
  props: {
    data: days,
    zoom: { enabled: true, visibleCategories: 14 },
    categoryAxis: {
      labels: { strategies: ['rotate', 'skip'], maxRotation: 45, minGap: 4 },
    },
  },
});
