import { addToggle } from '../../lib/dock-resize-controls.js';
import {
  dockResizeExample,
  pane,
  split,
} from '../../lib/dock-resize-example.js';

const layout = () =>
  split(
    'root',
    'horizontal',
    [0.4, 0.6],
    [
      pane('list', 'List'),
      split(
        'right',
        'vertical',
        [0.5, 0.5],
        [pane('detail', 'Detail'), pane('preview', 'Preview')],
      ),
    ],
  );

const TYPES = [
  'war-resize-start',
  'war-resize',
  'war-resize-end',
  'war-container-resize',
];

export default dockResizeExample(
  'DOCK-A02-F16',
  'Resize event lifecycle',
  'Every resize logs one start, the changes (once per frame while dragging) and one end, with its source. Escape cancels a drag.',
  layout,
  {
    setup: ({ s, stage, button, el }) => {
      const shown = new Set(TYPES);
      for (const type of TYPES) {
        const label = el('label', ` ${type}`);
        const box = el('input', '', { type: 'checkbox' }) as HTMLInputElement;
        box.checked = true;
        box.addEventListener('change', () =>
          box.checked ? shown.add(type) : shown.delete(type),
        );
        label.prepend(box);
        stage.append(label);
      }
      const log = el('pre', '');
      log.setAttribute('aria-label', 'Event log');
      log.style.cssText = 'max-block-size:12rem;overflow:auto';
      const lines: string[] = [];
      let isThrottled = false;
      let last = 0;
      addToggle({ stage, el }, 'Throttle resize events', false, (isOn) => {
        isThrottled = isOn;
      });
      for (const type of TYPES)
        s.addEventListener(type, (event) => {
          if (!shown.has(type)) return;
          // Throttled, the log takes one change each 200 ms; ends always show.
          if (type === 'war-resize' && isThrottled) {
            if (event.timeStamp - last < 200) return;
            last = event.timeStamp;
          }
          const { detail } = event as CustomEvent<Record<string, unknown>>;
          lines.push(
            `${type} ${String(detail['source'])} ${String(detail['splitterId'] ?? '')} ${JSON.stringify(detail['sizesAfter'] ?? '', (_, v: unknown) => (typeof v === 'number' ? Number(v.toFixed(3)) : v))}${detail['cancelled'] ? ' cancelled' : ''}`,
          );
          log.textContent = lines.slice(-12).join('\n');
        });
      button('Set sizes from code', () => s.setSizes('root', [1, 1]));
      button('Clear log', () => {
        lines.length = 0;
        log.textContent = '';
      });
      stage.append(log);
    },
    code: "s.addEventListener('war-resize-end', ({ detail }) => console.log(detail.source, detail.sizesAfter, detail.pixelsAfter));\nawait s.setSizes('root', [1, 1]); // source: 'api'",
  },
);
