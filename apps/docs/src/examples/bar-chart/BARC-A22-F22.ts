import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A22-F22',
  title: 'Font and image embedding for faithful exports',
  description:
    'embedFonts and embedImages inline assets as data URLs in the SVG.',
  expectedBehavior:
    'The exported SVG carries @font-face rules and inline images.',
  code: '  exportOptions: { embedFonts: true, embedImages: true }',
  props: {
    data: [
      { month: 'Jan', sales: 40 },
      { month: 'Feb', sales: 80 },
      { month: 'Mar', sales: 60 },
    ],
    exportOptions: { embedFonts: true, embedImages: true },
    toolbar: { items: ['svg'] },
  },
});
