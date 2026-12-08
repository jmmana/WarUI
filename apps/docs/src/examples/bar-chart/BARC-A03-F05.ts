import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A03-F05',
  title: 'Columnar data',
  description: 'Bind an object of column arrays.',
  expectedBehavior: 'Rows are rebuilt from the columns.',
  code: "  data: { month: ['Jan', 'Feb', 'Mar'], sales: [42, 78, 61] },",
  props: { data: { month: ['Jan', 'Feb', 'Mar'], sales: [42, 78, 61] } },
});
