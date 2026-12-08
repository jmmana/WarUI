import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A06-F18',
  title: 'Pixel and relative anchors',
  description: 'Pixel and relative anchors.',
  expectedBehavior: 'The stamp stays at a fixed place of the plot.',
  code: "  annotations: [{ id: 'stamp', type: 'text', text: 'Preliminary', anchor: { mode: 'relative', x: 0.15, y: 0.1 } }, { id: 'src', type: 'text', text: 'Source: ERP', anchor: { mode: 'pixel', x: 50, y: 8, origin: 'bottom-right' } }],",
  props: {
    annotations: [
      {
        id: 'stamp',
        type: 'text',
        text: 'Preliminary',
        anchor: { mode: 'relative', x: 0.15, y: 0.1 },
      },
      {
        id: 'src',
        type: 'text',
        text: 'Source: ERP',
        anchor: { mode: 'pixel', x: 50, y: 8, origin: 'bottom-right' },
      },
    ],
  },
});
