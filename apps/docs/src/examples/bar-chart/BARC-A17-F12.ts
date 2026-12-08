import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A17-F12',
  title: 'Data table toggle',
  description: 'A button reveals the table.',
  expectedBehavior: 'Press Show data table.',
  code: '  tableToggle: true,',
  props: { tableToggle: true },
});
