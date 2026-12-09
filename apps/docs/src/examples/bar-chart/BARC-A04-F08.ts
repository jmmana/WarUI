import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A04-F08',
  title: 'Tick label formatter',
  description: 'Format the category labels.',
  expectedBehavior: 'Each month shows the year.',
  code: '  categoryFormatter: (c) => `${c} 2026`,',
  props: {
    categoryFormatter: (c: string) => `${c} 2026`,
  },
});
