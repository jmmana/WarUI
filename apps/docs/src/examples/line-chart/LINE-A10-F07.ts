import { lineChartExample, note } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A10-F07',
  title: 'Zoom limits and bounds',
  description:
    'At least three months stay in view, and the window stays between February and November.',
  expectedBehavior:
    'Zooming in, also with a Shift drag, stops at three months and says "Maximum zoom reached". A drag shows a little past the bounds and springs back.',
  code: "  zoom: { minRange: 3, box: {}, pan: { overscroll: 0.2 } },\n  viewport: { x: ['Mar', 'Oct'], bounds: ['Feb', 'Nov'] },",
  props: {
    zoom: { minRange: 3, box: {}, pan: { overscroll: 0.2 } },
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
