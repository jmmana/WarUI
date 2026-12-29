import { lineChartExample } from '../../lib/line-chart-example.js';
import { input, select, toggle } from '../../lib/line-chart-controls.js';
import type { WarLineChartZoomToolbar } from '@warlockcode/warui';

export default lineChartExample({
  featureId: 'LINE-A10-F09',
  title: 'Zoom toolbar',
  description:
    'Buttons zoom around the middle, switch what a drag does and reset. The arrows move between them.',
  expectedBehavior:
    'Zoom in is disabled at the narrowest range and zoom out at the full range.',
  code: "  zoom: { pan: {}, box: {}, toolbar: { position: 'top-right', items: ['zoomIn', 'zoomOut', 'mode', 'reset'] } },",
  props: {
    zoom: { pan: {}, box: {}, toolbar: {} },
    setup: (chart, target) => {
      let toolbar: WarLineChartZoomToolbar = {};
      const apply = (next: WarLineChartZoomToolbar) => {
        toolbar = { ...toolbar, ...next };
        chart.zoom = { pan: {}, box: {}, toolbar };
      };
      select(target, 'position', ['top-right', 'top-left', 'bottom-right'], (value) =>
        apply({ position: value as 'top-left' }),
      );
      input(target, 'items', { type: 'text', value: 'zoomIn,zoomOut,mode,reset' }, (node) =>
        apply({
          items: node.value
            .split(',')
            .map((item) => item.trim())
            .filter((item) => ['zoomIn', 'zoomOut', 'mode', 'reset'].includes(item)) as 'reset'[],
        }),
      );
      toggle(target, 'custom icons', false, (on) =>
        apply({
          renderItem: on
            ? (item) => ({ zoomIn: '🔍', zoomOut: '🔭', mode: '⬚', reset: '↺' })[item]
            : undefined,
        } as WarLineChartZoomToolbar),
      );
    },
  },
});
