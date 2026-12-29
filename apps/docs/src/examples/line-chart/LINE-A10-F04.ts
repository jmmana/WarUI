import { lineChartExample, note } from '../../lib/line-chart-example.js';
import { input, select } from '../../lib/line-chart-controls.js';
import type { WarLineChartZoom } from '@warlockcode/warui';

export default lineChartExample({
  featureId: 'LINE-A10-F04',
  title: 'Box zoom',
  description:
    'Shift and drag draws a band to zoom to; a plain drag pans. Escape drops the band.',
  expectedBehavior:
    'The chart zooms to the months under the band and reports them.',
  code: '  zoom: { box: {}, pan: {} },',
  props: {
    zoom: { box: {}, pan: {} },
    setup: (chart, target) => {
      let zoom: WarLineChartZoom = chart.zoom!;
      const apply = (next: WarLineChartZoom) => {
        zoom = { ...zoom, ...next };
        chart.zoom = zoom;
      };
      select(target, 'modifier key', ['shift', 'alt', 'none'], (modifierKey) =>
        apply({ box: { ...zoom.box, modifierKey: modifierKey as 'alt' } }),
      );
      input(target, 'minimum size', { type: 'number', value: '8' }, (node) =>
        apply({ box: { ...zoom.box, minSize: Number(node.value) } }),
      );
      input(target, 'fill opacity', { type: 'range', min: '0', max: '1', step: '0.05', value: '0.2' }, (node) =>
        apply({
          box: {
            ...zoom.box,
            style: {
              fill: `color-mix(in srgb, var(--war-color-primary) ${Number(node.value) * 100}%, transparent)`,
            },
          },
        }),
      );
      const write = note(target, 'No band drawn yet');
      chart.addEventListener('war-box-zoom', (event) => {
        const { x } = (event as CustomEvent<{ x: [string, string] }>).detail;
        write(`Zoomed to ${x[0]} to ${x[1]}`);
      });
    },
  },
});
