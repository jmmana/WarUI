import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A23-F08',
  title: 'Image Export (PNG and SVG)',
  description: 'PNG and SVG export with file name, scale and background.',
  expectedBehavior:
    'The export tool lists both formats and downloads `sales-report.png` or `.svg` of the current view.',
  code: "  toolbar: { items: ['export'], export: { formats: ['png', 'svg'], fileName: 'sales-report', scale: 3, background: '#ffffff' } },\n  onEvent: 'war-export',",
  props: {
    toolbar: {
      items: ['export'],
      export: {
        formats: ['png', 'svg'],
        fileName: 'sales-report',
        scale: 3,
        background: '#ffffff',
      },
    },
    onEvent: 'war-export',
  },
});
