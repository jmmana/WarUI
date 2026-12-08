import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A01-F14',
  title: 'Rounded corners',
  description: 'Round the bar corners.',
  expectedBehavior: 'All corners are rounded.',
  code: '  cornerRadius: 10,',
  props: { cornerRadius: 10 },
});
