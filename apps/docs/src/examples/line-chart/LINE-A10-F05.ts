import { lineChartExample } from '../../lib/line-chart-example.js';
import { select, toggle } from '../../lib/line-chart-controls.js';
import type { WarLineChartZoom } from '@warlockcode/warui';

export default lineChartExample({
  featureId: 'LINE-A10-F05',
  title: 'Pinch zoom and touch pan',
  description:
    'Two fingers zoom around the point between them. With two fingers to pan, one finger scrolls the page.',
  expectedBehavior:
    'The toolbar buttons do the same without a second finger.',
  code: "  zoom: { pinch: {}, pan: { touchFingers: 2 }, toolbar: {}, touchAction: 'pan-y' },",
  props: {
    frame: true,
    zoom: { pinch: {}, pan: { touchFingers: 2 }, toolbar: {} },
    setup: (chart, target) => {
      let zoom: WarLineChartZoom = chart.zoom!;
      const apply = (next: WarLineChartZoom) => {
        zoom = { ...zoom, ...next };
        chart.zoom = zoom;
      };
      toggle(target, 'pinch', true, (on) => apply({ pinch: { enabled: on } }));
      select(target, 'pan fingers', ['2', '1'], (value) =>
        apply({ pan: { touchFingers: value === '1' ? 1 : 2 } }),
      );
      select(target, 'touch-action', ['pan-y', 'none'], (touchAction) =>
        apply({ touchAction }),
      );
    },
  },
});
