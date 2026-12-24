import { lineChartExample, note } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A10-F07',
  title: 'Zoom limits and bounds',
  description:
    'At least three months stay in view, and the window stays between February and November.',
  expectedBehavior:
    'Zooming in stops at three months and says "Maximum zoom reached"; zooming out stops at the bounds.',
  code: "  zoom: { minRange: 3 },\n  viewport: { x: ['Mar', 'Oct'], bounds: ['Feb', 'Nov'] },",
  props: {
    zoom: { minRange: 3 },
    viewport: { x: ['Mar', 'Oct'], bounds: ['Feb', 'Nov'] },
    setup: (chart, target) => {
      const write = note(target, 'No limit reached yet');
      chart.addEventListener('war-zoom-limit', (event) => {
        const { limit } = (event as CustomEvent<{ limit: 'min' | 'max' }>)
          .detail;
        write(limit === 'min' ? 'Narrowest range' : 'Widest range');
      });
    },
  },
});
