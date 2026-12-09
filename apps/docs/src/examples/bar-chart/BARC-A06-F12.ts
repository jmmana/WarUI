import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A06-F12',
  title: 'Standard deviation band',
  description: 'Standard deviation band.',
  expectedBehavior: 'Mean plus or minus one deviation; outliers are outlined.',
  code: "  statBands: [{ type: 'stddev', k: 1, highlightOutside: true }],",
  props: {
    statBands: [{ type: 'stddev', k: 1, highlightOutside: true }],
  },
});
