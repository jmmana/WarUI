import { button, lineChartExample } from '../../lib/line-chart-example.js';
import { select, toggle } from '../../lib/line-chart-controls.js';
import type { WarLineChartZoom } from '@warlockcode/warui';

export default lineChartExample({
  featureId: 'LINE-A10-F03',
  title: 'Reset zoom',
  description:
    'Starts on March to August. A button, a double click, 0 or Escape return to that window.',
  expectedBehavior:
    'After zooming, "Reset zoom" appears; using it shows March to August again.',
  code: "  zoom: { resetTarget: 'initial' },\n  viewport: { x: ['Mar', 'Aug'] },",
  props: {
    zoom: { resetTarget: 'initial' },
    viewport: { x: ['Mar', 'Aug'] },
    setup: (chart, target) => {
      let zoom: WarLineChartZoom = chart.zoom!;
      const apply = (next: WarLineChartZoom) => {
        zoom = { ...zoom, ...next };
        chart.zoom = zoom;
      };
      toggle(target, 'reset button', true, (resetButton) =>
        apply({ resetButton }),
      );
      toggle(target, 'reset on double click', true, (resetOnDoubleClick) =>
        apply({ resetOnDoubleClick }),
      );
      select(target, 'reset target', ['initial', 'full'], (resetTarget) =>
        apply({ resetTarget: resetTarget as 'full' }),
      );
      button(target, 'Call resetZoom()', () => chart.resetZoom());
    },
  },
});
