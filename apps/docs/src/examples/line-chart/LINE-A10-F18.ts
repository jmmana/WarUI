import { lineChartExample } from '../../lib/line-chart-example.js';
import { input, select, toggle } from '../../lib/line-chart-controls.js';
import type { WarLineChartNavigator } from '@warlockcode/warui';

export default lineChartExample({
  featureId: 'LINE-A10-F18',
  title: 'Navigator handles',
  description:
    'Drag the grips to resize the window and its body to pan. Arrows and Page Up or Down do the same from the keyboard.',
  expectedBehavior:
    'The grips never cross; with live update off the chart moves on release.',
  code: "  viewport: { x: [4, null] },\n  zoom: { navigator: { liveUpdate: true, handles: { style: 'bar', step: 1 } } },",
  props: {
    viewport: { x: [4, null] },
    zoom: { navigator: {} },
    setup: (chart, target) => {
      let navigator: WarLineChartNavigator = {};
      const apply = (next: WarLineChartNavigator) => {
        navigator = { ...navigator, ...next };
        chart.zoom = { navigator };
      };
      toggle(target, 'live update', true, (on) => apply({ liveUpdate: on }));
      select(target, 'handle style', ['bar', 'circle'], (value) =>
        apply({ handles: { ...navigator.handles, style: value as 'bar' } }),
      );
      input(target, 'keyboard step', { type: 'number', value: '1' }, (node) =>
        apply({ handles: { ...navigator.handles, step: Number(node.value) } }),
      );
    },
  },
});
