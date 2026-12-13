import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A22-F12',
  title: 'Print layout options',
  description:
    'print.orientation, fit, includeDataTable and pageBreak shape the print document.',
  expectedBehavior:
    'Landscape uses an @page size hint and the data table follows the chart, repeating its header on each page.',
  code: "  print: { orientation: 'landscape', fit: 'page', includeDataTable: true, includeLegend: true, pageBreak: 'before-table' }",
  props: {
    data: Array.from({ length: 20 }, (_, i) => ({
      month: `Category ${i + 1}`,
      sales: 20 + ((i * 17) % 70),
    })),
    print: {
      orientation: 'landscape',
      fit: 'page',
      includeTitle: true,
      includeDataTable: true,
      includeLegend: true,
      pageBreak: 'before-table',
    },
    toolbar: { items: ['print'] },
  },
});
