import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A03-F08',
  title: 'Category domain',
  description: 'Fix the bands, including empty ones.',
  expectedBehavior: 'May has an empty band and months run backwards.',
  code: "  categories: ['May', 'Apr', 'Mar', 'Feb', 'Jan'],",
  props: { categories: ['May', 'Apr', 'Mar', 'Feb', 'Jan'] },
});
