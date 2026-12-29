import { lineChartExample } from '../../lib/line-chart-example.js';
import { input, toggle } from '../../lib/line-chart-controls.js';
import type { WarLineChartNavigator } from '@warlockcode/warui';

export default lineChartExample({
  featureId: 'LINE-A10-F17',
  title: 'Navigator',
  description:
    'A small chart of everything, with the window of the plot on it. A click outside the window centres it there.',
  expectedBehavior: 'The window follows every zoom and pan.',
  code: "  viewport: { x: [0, 3] },\n  zoom: { pan: {}, navigator: { height: 60 } },",
  props: {
    viewport: { x: [0, 3] },
    zoom: { pan: {}, navigator: {} },
    setup: (chart, target) => {
      let navigator: WarLineChartNavigator = {};
      const apply = (next: WarLineChartNavigator) => {
        navigator = { ...navigator, ...next };
        chart.zoom = { pan: {}, navigator };
      };
      toggle(target, 'navigator', true, (on) => apply({ enabled: on }));
      input(target, 'height', { type: 'range', min: '40', max: '120', value: '60' }, (node) =>
        apply({ height: Number(node.value) }),
      );
      input(target, 'mask opacity', { type: 'range', min: '0', max: '1', step: '0.05', value: '0.15' }, (node) =>
        apply({ maskStyle: { opacity: Number(node.value) } }),
      );
    },
  },
});
