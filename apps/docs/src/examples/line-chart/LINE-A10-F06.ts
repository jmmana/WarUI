import { lineChartExample } from '../../lib/line-chart-example.js';
import { select, toggle } from '../../lib/line-chart-controls.js';
import type { WarLineChartZoom } from '@warlockcode/warui';

export default lineChartExample({
  featureId: 'LINE-A10-F06',
  title: 'Axis-constrained zoom',
  description:
    'Choose which axis the wheel zooms. Over an axis only that axis changes. Shift with up or down zooms y from the keyboard.',
  expectedBehavior:
    'In x mode the values stay put; an axis marked as not zoomable never changes.',
  code: "  zoom: { mode: 'x', axisHoverMode: true, pan: { mode: 'xy' } },\n  yAxis: { zoomable: true },",
  props: {
    zoom: { mode: 'x', axisHoverMode: true, pan: { mode: 'xy' } },
    setup: (chart, target) => {
      let zoom: WarLineChartZoom = chart.zoom!;
      const apply = (next: WarLineChartZoom) => {
        zoom = { ...zoom, ...next };
        chart.zoom = zoom;
      };
      select(target, 'mode', ['x', 'y', 'xy'], (mode) =>
        apply({ mode: mode as 'x' }),
      );
      toggle(target, 'axis hover', true, (on) => apply({ axisHoverMode: on }));
      toggle(target, 'x zoomable', true, (zoomable) => {
        chart.xAxis = { ...chart.xAxis, zoomable };
      });
      toggle(target, 'y zoomable', true, (zoomable) => {
        chart.yAxis = { ...chart.yAxis, zoomable };
      });
    },
  },
});
