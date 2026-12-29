import { lineChartExample } from '../../lib/line-chart-example.js';
import { input, toggle } from '../../lib/line-chart-controls.js';
import type { WarLineChartZoom } from '@warlockcode/warui';

export default lineChartExample({
  featureId: 'LINE-A10-F08',
  title: 'Keyboard zoom and pan',
  description:
    'Focus the plot: + and - zoom, the arrows pan (with Shift, five times as far), Home and End jump to the ends, 0 resets.',
  expectedBehavior:
    'Each key changes the window, and the new range is announced once the keys stop.',
  code: "  zoom: { keyboard: { arrows: 'pan', panStep: 0.25 } },\n  viewport: { x: ['Mar', 'Aug'] },",
  props: {
    zoom: { keyboard: { arrows: 'pan', panStep: 0.25 } },
    viewport: { x: ['Mar', 'Aug'] },
    setup: (chart, target) => {
      let zoom: WarLineChartZoom = chart.zoom!;
      const apply = (next: WarLineChartZoom) => {
        zoom = { ...zoom, ...next };
        chart.zoom = zoom;
      };
      input(target, 'pan step %', { type: 'number', value: '25' }, (node) =>
        apply({ keyboard: { ...zoom.keyboard, panStep: Number(node.value) / 100 } }),
      );
      input(target, 'zoom step', { type: 'number', value: '0.25' }, (node) =>
        apply({ keyboard: { ...zoom.keyboard, zoomStep: Number(node.value) } }),
      );
      toggle(target, 'custom bindings (i and o zoom)', false, (on) =>
        apply({
          keyboard: {
            ...zoom.keyboard,
            bindings: on ? { zoomIn: ['i'], zoomOut: ['o'] } : {},
          },
        }),
      );
    },
  },
});
