import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A01-F22',
  title: 'Crisp edges: pixel snapping and device pixel ratio',
  description:
    'pixelSnap rounds bar edges to whole device pixels; pixelRatio overrides the ratio.',
  expectedBehavior:
    'Edges stay crisp and gaps uniform; a ratio change re-renders.',
  code: '  pixelSnap: true, pixelRatio: 2, barRatio: 0.7,',
  props: {
    data: Array.from({ length: 40 }, (_, i) => ({
      month: `M${i + 1}`,
      sales: 20 + ((i * 37) % 70),
    })),
    pixelSnap: true,
    pixelRatio: 2,
  },
});
