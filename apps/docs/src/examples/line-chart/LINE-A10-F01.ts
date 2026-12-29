import { lineChartExample, note } from '../../lib/line-chart-example.js';
import { input, select, toggle } from '../../lib/line-chart-controls.js';
import type { WarLineChartZoom } from '@warlockcode/warui';

export default lineChartExample({
  featureId: 'LINE-A10-F01',
  title: 'Mouse wheel zoom',
  description: 'The wheel zooms the months around the cursor.',
  expectedBehavior:
    'Scrolling over the plot zooms in or out; with all months shown, scrolling out moves the page.',
  code: "  zoom: { wheel: { speed: 0.2 }, anchor: 'cursor' },",
  props: {
    zoom: { wheel: { speed: 0.2 }, anchor: 'cursor' },
    setup: (chart, target) => {
      let zoom: WarLineChartZoom = chart.zoom!;
      const apply = (next: WarLineChartZoom) => {
        zoom = { ...zoom, ...next };
        chart.zoom = zoom;
      };
      toggle(target, 'wheel zoom', true, (enabled) =>
        apply({ wheel: { ...zoom.wheel, enabled } }),
      );
      input(target, 'zoom speed', { type: 'range', min: '0.05', max: '0.5', step: '0.05', value: '0.2' }, (node) =>
        apply({ wheel: { ...zoom.wheel, speed: Number(node.value) } }),
      );
      select(target, 'anchor', ['cursor', 'center'], (anchor) =>
        apply({ anchor: anchor as 'center' }),
      );
      const write = note(target, 'Showing all months');
      chart.addEventListener('war-viewport-change', (event) => {
        const { x } = (event as CustomEvent<{ x: [string, string] }>).detail;
        write(`Showing ${x[0]} to ${x[1]}`);
      });
    },
  },
});
