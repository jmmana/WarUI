import { lineChartExample, note } from '../../lib/line-chart-example.js';
import { input, select, toggle } from '../../lib/line-chart-controls.js';
import type { WarLineChartPan } from '@warlockcode/warui';

export default lineChartExample({
  featureId: 'LINE-A10-F02',
  title: 'Drag to pan',
  description: 'Drag the plot to move the months in view.',
  expectedBehavior:
    'The window follows the mouse and keeps its width; a click still works and touch scrolls the page.',
  code: "  zoom: { pan: {} },\n  viewport: { x: ['Mar', 'Aug'] },",
  props: {
    zoom: { pan: {} },
    viewport: { x: ['Mar', 'Aug'] },
    setup: (chart, target) => {
      let pan: WarLineChartPan = {};
      const apply = (next: WarLineChartPan) => {
        pan = { ...pan, ...next };
        chart.zoom = { mode: 'xy', pan };
      };
      toggle(target, 'pan', true, (on) => apply({ enabled: on }));
      select(target, 'pan mode', ['x', 'y', 'xy'], (mode) =>
        apply({ mode: mode as 'x' }),
      );
      input(target, 'threshold', { type: 'range', min: '0', max: '10', value: '5' }, (node) =>
        apply({ threshold: Number(node.value) }),
      );
      const write = note(target, 'Not dragged yet');
      chart.addEventListener('war-pan', (event) => {
        const { x } = (event as CustomEvent<{ x: [string, string] }>).detail;
        write(`Showing ${x[0]} to ${x[1]}`);
      });
    },
  },
});
