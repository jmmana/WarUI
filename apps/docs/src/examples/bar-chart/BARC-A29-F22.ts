import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A29-F22',
  title: 'Local-Only Diagnostics Hook',
  description: 'Diagnostics stay in the page as events.',
  expectedBehavior: 'Invalid values raise `war-data-warning`; nothing is sent.',
  code: "  data: [{ month: 'Jan', sales: 'n/a' }, { month: 'Feb', sales: 40 }], onEvent: 'war-data-warning',\n  setup: (chart) => { chart.data = [{ month: 'Jan', sales: 'oops' }, { month: 'Feb', sales: 40 }]; },",
  props: {
    data: [
      { month: 'Jan', sales: 'n/a' },
      { month: 'Feb', sales: 40 },
    ],
    onEvent: 'war-data-warning',
    setup: (chart) => {
      chart.data = [
        { month: 'Jan', sales: 'oops' },
        { month: 'Feb', sales: 40 },
      ];
    },
  },
});
