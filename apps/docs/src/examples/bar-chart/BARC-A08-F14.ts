import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A08-F14',
  title: 'Legend title and groups',
  description: 'Group entries under headings.',
  expectedBehavior: 'A title with Income and Spend groups.',
  code: "  series: [{ key: 'sales', label: 'Sales', legendGroup: 'Income' }, { key: 'costs', label: 'Costs', legendGroup: 'Spend' }], legend: { title: 'Money' },",
  props: {
    series: [
      { key: 'sales', label: 'Sales', legendGroup: 'Income' },
      { key: 'costs', label: 'Costs', legendGroup: 'Spend' },
    ],
    legend: { title: 'Money' },
  },
});
