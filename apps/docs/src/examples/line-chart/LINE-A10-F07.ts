import { lineChartExample, note } from '../../lib/line-chart-example.js';
import { input, select } from '../../lib/line-chart-controls.js';
import type { WarLineChartZoom } from '@warlockcode/warui';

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
      let zoom: WarLineChartZoom = chart.zoom!;
      const apply = (next: WarLineChartZoom) => {
        zoom = { ...zoom, ...next };
        chart.zoom = zoom;
      };
      for (const [name, value] of [['minRange', 3], ['maxRange', 12]] as const)
        input(target, name, { type: 'number', value: String(value) }, (node) =>
          apply({ [name]: Number(node.value) }),
        );
      input(target, 'overscroll', { type: 'range', min: '0', max: '0.5', step: '0.05', value: '0.2' }, (node) =>
        apply({ pan: { overscroll: Number(node.value) } }),
      );
      select(target, 'bounds', ['custom', 'data'], (value) => {
        chart.viewport = {
          ...chart.viewport,
          bounds: value === 'data' ? [null, null] : ['Feb', 'Nov'],
        };
      });
      const write = note(target, 'No limit reached yet');
      chart.addEventListener('war-zoom-limit', (event) => {
        const { limit } = (event as CustomEvent<{ limit: 'min' | 'max' }>)
          .detail;
        write(limit === 'min' ? 'Narrowest range' : 'Widest range');
      });
    },
  },
});
