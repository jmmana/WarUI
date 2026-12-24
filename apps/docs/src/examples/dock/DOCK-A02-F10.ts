import { addSelect, addToggle } from '../../lib/dock-resize-controls.js';
import {
  dockResizeExample,
  pane,
  showLayout,
  split,
  type DockNode,
} from '../../lib/dock-resize-example.js';

const layout = (top = 'live', bottom = 'ghost'): DockNode =>
  split(
    'root',
    'vertical',
    [0.5, 0.5],
    [
      {
        ...split(
          'live',
          'horizontal',
          [0.5, 0.5],
          [pane('a', 'Top left'), pane('b', 'Top right')],
        ),
        resizeMode: top,
      },
      {
        ...split(
          'ghost',
          'horizontal',
          [0.5, 0.5],
          [pane('c', 'Bottom left'), pane('d', 'Bottom right')],
        ),
        resizeMode: bottom,
      },
    ],
  );

export default dockResizeExample(
  'DOCK-A02-F10',
  'Live and ghost resize modes',
  'The upper panes follow the drag. The lower ones show a line and resize once, on release. Keys always resize at once.',
  () => layout(),
  {
    setup: ({ s, stage, el, log }) => {
      const modes = ['live', 'ghost'];
      const panel = { stage, el };
      ['Upper split', 'Lower split'].forEach((name, i) => {
        const select = addSelect(panel, name, ['live', 'ghost'], (mode) => {
          modes[i] = mode;
          showLayout(s, layout(modes[0], modes[1]));
        });
        select.value = modes[i]!;
      });
      addToggle(panel, 'Heavy content', false, (isOn) => {
        for (const body of s.querySelectorAll(':scope > p'))
          body.textContent = 'Heavy content. '.repeat(isOn ? 2000 : 1);
      });
      const meter = el('output', '', { 'aria-label': 'Frames per second' });
      let frame = 0;
      addToggle(panel, 'Show FPS meter', false, (isOn) => {
        const view = stage.ownerDocument.defaultView!;
        view.cancelAnimationFrame(frame);
        meter.textContent = '';
        let count = 0;
        let since = view.performance.now();
        const tick = (now: number) => {
          count += 1;
          if (now - since >= 500) {
            meter.textContent = `${Math.round((count * 1000) / (now - since))} fps`;
            count = 0;
            since = now;
          }
          if (meter.isConnected) frame = view.requestAnimationFrame(tick);
        };
        if (isOn) frame = view.requestAnimationFrame(tick);
      });
      stage.append(meter);
      s.addEventListener('war-resize-end', (event) => {
        const { detail } = event as CustomEvent<{ splitId: string }>;
        log(`war-resize-end ${detail.splitId}`);
      });
    },
    code: "{ type: 'split', resizeMode: 'ghost' } // default: 'live'\n// in ghost mode war-resize has isPreview: true\nwar-dock-manager { --war-splitter-ghost-color: royalblue; }",
  },
);
