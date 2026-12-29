import { button, lineChartExample } from '../../lib/line-chart-example.js';
import { input, select } from '../../lib/line-chart-controls.js';

export default lineChartExample({
  featureId: 'LINE-A10-F12',
  title: 'Viewport change events',
  description:
    'Each gesture has a start, its changes and an end, with what made it. A handler that throws does not stop the chart.',
  expectedBehavior:
    'The log shows one start, at most one change a frame and one end per gesture; a debounce delays the end until the chart is left alone.',
  code: "  zoom: { pan: {}, box: {}, events: { debounceMs: 300 } },\n  // 'war-viewport-change-start', 'war-viewport-change', 'war-viewport-change-end'",
  props: {
    zoom: { pan: {}, box: {} },
    setup: (chart, target) => {
      let only = 'all';
      const lines: { source: string; text: string }[] = [];
      const out = target.ownerDocument.createElement('output');
      out.style.cssText =
        'display:block;white-space:pre;height:10rem;overflow:auto';
      const write = () => {
        out.textContent = lines
          .filter((line) => only === 'all' || line.source === only)
          .map((line) => line.text)
          .join('\n');
      };
      for (const name of ['change-start', 'change', 'change-end'])
        chart.addEventListener(`war-viewport-${name}`, (event) => {
          const { source, x } = (event as CustomEvent).detail as {
            source: string;
            x: [string, string];
          };
          const time = new Date().toISOString().slice(11, 23);
          lines.unshift({
            source,
            text: `${time} ${name} ${source} ${x[0]} to ${x[1]}`,
          });
          write();
        });
      input(
        target,
        'debounce ms',
        { type: 'range', min: '0', max: '1000', step: '50', value: '0' },
        (node) => {
          const debounceMs = Number(node.value);
          chart.zoom = {
            pan: {},
            box: {},
            ...(debounceMs && { events: { debounceMs } }),
          };
        },
      );
      select(
        target,
        'source',
        ['all', 'wheel', 'pan', 'box', 'keyboard', 'reset'],
        (value) => {
          only = value;
          write();
        },
      );
      button(target, 'Clear log', () => {
        lines.length = 0;
        write();
      });
      target.append(out);
    },
  },
});
