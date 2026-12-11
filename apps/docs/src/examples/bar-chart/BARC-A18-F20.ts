import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A18-F20',
  title: 'Localized accessible descriptions and data table',
  description:
    'messages.chartSummary and barDescription template the announced text; accessibleTable keeps a hidden table.',
  expectedBehavior:
    'The summary and bar names change with the locale; the hidden table carries lang and dir and translated headers.',
  code: "  locale: 'es-MX', accessibleTable: true, messages: { chartSummary: '...' }",
  props: {
    data: [
      { month: 'Ene', sales: 40 },
      { month: 'Feb', sales: 80 },
      { month: 'Mar', sales: 60 },
    ],
    locale: 'es-MX',
    ariaLabel: 'Ventas por mes',
    accessibleTable: true,
  },
});
