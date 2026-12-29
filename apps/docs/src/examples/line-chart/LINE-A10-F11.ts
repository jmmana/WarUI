import { button, lineChartExample } from '../../lib/line-chart-example.js';
import { input } from '../../lib/line-chart-controls.js';
import type { WarLineChartZoomMethods } from '@warlockcode/warui';

export default lineChartExample({
  featureId: 'LINE-A10-F11',
  title: 'Programmatic viewport control',
  description:
    'The host reads and sets the window. With controlled, gestures and methods only ask and the host applies.',
  expectedBehavior:
    'Each button changes the window and the output shows what getViewport returns.',
  code: "  zoom: { pan: {}, controlled: false },\n  // chart.setViewport({ x: [10, 40] }, { animate: true, announce: true })\n  // chart.zoomBy(2); chart.panBy(5); chart.fitTo({ series: ['a'] }); chart.getViewport()\n  // Calls made before the first render wait for it.",
  props: {
    zoom: { pan: {} },
    setup: (element, target) => {
      const chart = element as typeof element & WarLineChartZoomMethods;
      const doc = target.ownerDocument;
      const out = doc.createElement('output');
      out.style.display = 'block';
      const show = () => {
        out.textContent = JSON.stringify(chart.getViewport());
      };
      const values = { min: '0', max: '5', zoom: '2', pan: '1' };
      for (const name of ['min', 'max', 'zoom', 'pan'] as const)
        input(
          target,
          name,
          { type: 'number', value: values[name] },
          (node) => (values[name] = node.value),
        );
      const options = { animate: true, announce: true };
      const run = (act: () => void) => () => {
        act();
        setTimeout(show, 300);
      };
      button(
        target,
        'Apply',
        run(() =>
          chart.setViewport(
            { x: [Number(values.min), Number(values.max)] },
            options,
          ),
        ),
      );
      button(
        target,
        'zoomBy',
        run(() => chart.zoomBy(Number(values.zoom), options)),
      );
      button(
        target,
        'panBy',
        run(() => chart.panBy(Number(values.pan), options)),
      );
      button(target, 'getViewport', show);
      let isControlled = false;
      button(target, 'Controlled / uncontrolled', () => {
        isControlled = !isControlled;
        chart.zoom = { pan: {}, controlled: isControlled };
      });
      chart.addEventListener('war-viewport-change', (event) => {
        if (isControlled)
          chart.viewport = (event as CustomEvent).detail.viewport;
      });
      target.append(out);
    },
  },
});
