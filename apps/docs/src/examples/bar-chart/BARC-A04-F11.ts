import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A04-F11',
  title: 'Truncated labels',
  description: 'Long labels end in an ellipsis; hover for the full text.',
  expectedBehavior: 'Labels are cut at 60px.',
  code: '  categoryFormatter: (c: string) => `${c} 2026 quarter`, categoryAxis: { maxWidth: 60 },',
  props: {
    categoryFormatter: (c: string) => `${c} 2026 quarter`,
    categoryAxis: { maxWidth: 60 },
  },
});
