import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A02-F12',
  title: 'Waterfall subtotals, totals and connectors',
  description:
    'Subtotal and total bars start at zero and connectors link bars.',
  expectedBehavior: 'Gross profit and net income reach the baseline.',
  code: "  data: pnl, layout: 'waterfall', waterfall: { connectors: true, connectorDash: '4 3' },  // rows may set isSubtotal / isTotal",
  props: {
    data: [
      { month: 'Revenue', sales: 120 },
      { month: 'COGS', sales: -45 },
      { month: 'Gross profit', sales: 0, isSubtotal: true },
      { month: 'Opex', sales: -30 },
      { month: 'Tax', sales: -10 },
      { month: 'Net income', sales: 0, isTotal: true },
    ],
    layout: 'waterfall',
    waterfall: { connectors: true, connectorDash: '4 3' },
  },
});
