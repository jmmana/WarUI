import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A22-F24',
  title: 'Accessible export outputs',
  description:
    'Exports carry role, title, description and a tagged PDF structure.',
  expectedBehavior:
    'The SVG has role img with title and desc; the tagged PDF has a Figure with Alt text and a table.',
  code: "  exportOptions: { accessibility: { description: '...' }, pdf: { tagged: true } }",
  props: {
    data: [
      { month: 'Jan', sales: 40 },
      { month: 'Feb', sales: 80 },
      { month: 'Mar', sales: 60 },
    ],
    exportOptions: {
      accessibility: {
        description: 'Sales rise from January to February, then fall.',
      },
      pdf: { tagged: true },
    },
    toolbar: { items: ['svg', 'pdf'] },
  },
});
