import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A22-F14',
  title: 'PDF page setup and metadata',
  description:
    'export.pdf sets page size, margins, header, footer and metadata.',
  expectedBehavior:
    'The PDF is A4 portrait with 15 mm margins, a header and footer, and document properties.',
  code: "  exportOptions: { pdf: { pageSize: 'A4', margins: 15, header: '{title}', footer: 'Page {page} of {pages} - {date}', metadata: { title: 'Sales', author: 'WarUI' } } }",
  props: {
    data: [
      { month: 'Jan', sales: 40 },
      { month: 'Feb', sales: 80 },
      { month: 'Mar', sales: 60 },
    ],
    exportOptions: {
      pdf: {
        pageSize: 'A4',
        orientation: 'portrait',
        margins: 15,
        header: '{title}',
        footer: 'Page {page} of {pages} - {date}',
        metadata: { title: 'Sales', author: 'WarUI' },
      },
    },
    toolbar: { items: ['pdf'] },
  },
});
