import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A22-F25',
  title: 'Localized export UI and output',
  description:
    "messages['export.*'], export.csv.valueMode and the chart locale drive the export UI and files.",
  expectedBehavior:
    'Menu items and toasts follow the locale; RTL mirrors the toolbar; overridden messages win.',
  code: "  locale: 'fr-FR', messages: { 'export.png': 'Image PNG' }, exportOptions: { csv: { valueMode: 'locale' } }",
  props: {
    data: [
      { month: 'Jan', sales: 1234.5 },
      { month: 'Feb', sales: 987.25 },
    ],
    locale: 'fr-FR',
    messages: { 'export.png': 'Image PNG', 'export.exported': 'Exporte' },
    exportOptions: { csv: { valueMode: 'locale' } },
    toolbar: { items: ['png', 'csv'], position: 'start' },
  },
});
