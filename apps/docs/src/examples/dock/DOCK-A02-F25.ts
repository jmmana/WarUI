import {
  addSelect,
  addSlider,
  addToggle,
} from '../../lib/dock-resize-controls.js';
import {
  dockResizeExample,
  pane,
  showLayout,
  split,
  type DockNode,
} from '../../lib/dock-resize-example.js';

/** A grid of `count` panes, up to eight in a row. */
const layout = (count = 40, resizeMode = 'live'): DockNode => {
  const rows = Math.ceil(count / 8);
  const columns = Math.ceil(count / rows);
  let made = 0;
  const children = Array.from({ length: rows }, (_, row) => {
    const size = Math.min(columns, count - made);
    const cells = Array.from({ length: size }, () => {
      made += 1;
      return pane(`p${made}`, `Chart ${made}`);
    });
    const shares = cells.map(() => 1 / size);
    return {
      ...split(`row${row}`, 'horizontal', shares, cells),
      resizeMode,
    };
  });
  const shares = children.map(() => 1 / rows);
  return { ...split('root', 'vertical', shares, children), resizeMode };
};

export default dockResizeExample(
  'DOCK-A02-F25',
  'Resize performance with many panes',
  'Sizes are written once per frame and each chart is told its new size once, after the drag settles. Budget: one layout write per frame.',
  () => layout(),
  {
    setup: ({ s, stage, el, log }) => {
      const doc = stage.ownerDocument;
      const view = doc.defaultView!;
      let count = 40;
      let mode = 'live';
      let redraws = 0;
      const draw = (id: string, width: number) => {
        const body = s.querySelector<HTMLElement>(`[slot="${id}"]`);
        const canvas = doc.createElement('canvas');
        canvas.width = Math.max(1, Math.round(width - 8));
        canvas.height = 40;
        const paint = canvas.getContext?.('2d');
        for (let x = 0; paint && x < canvas.width; x += 6)
          paint.fillRect(x, 40 - ((x * 13) % 37) - 2, 4, 40);
        body?.replaceChildren(canvas);
      };
      const meter = el('output', '', { 'aria-label': 'Meters' });
      meter.hidden = true;
      let fps = 0;
      let layoutTime = 0;
      const report = () => {
        meter.textContent = `${fps} fps, layout ${layoutTime.toFixed(1)} ms, ${redraws} redraws`;
      };
      s.addEventListener('war-pane-content-resize', (event) => {
        const { detail } = event as CustomEvent<{
          paneId: string;
          width: number;
        }>;
        draw(detail.paneId, detail.width);
        redraws += 1;
        report();
      });
      // From the new sizes to the panes laid out with them.
      s.addEventListener('war-resize', () => {
        const start = view.performance.now();
        void s.updateComplete.then(() => {
          void s.offsetHeight;
          layoutTime = view.performance.now() - start;
        });
      });
      const panel = { stage, el };
      const show = () => showLayout(s, layout(count, mode));
      addSlider(
        panel,
        'Pane count',
        { min: 4, max: 100, value: 40 },
        (value) => {
          count = value;
          show();
        },
      );
      addSlider(
        panel,
        'Content debounce (ms)',
        { min: 0, max: 500, value: 100 },
        (value) => (s.paneContentResizeDebounce = value),
      );
      addSelect(panel, 'Resize mode', ['live', 'ghost'], (value) => {
        mode = value;
        show();
        log(`resizeMode ${value}`);
      });
      let frame = 0;
      addToggle(panel, 'Show meters', false, (isOn) => {
        meter.hidden = !isOn;
        view.cancelAnimationFrame(frame);
        let since = view.performance.now();
        let frames = 0;
        const tick = (now: number) => {
          frames += 1;
          if (now - since >= 500) {
            fps = Math.round((frames * 1000) / (now - since));
            since = now;
            frames = 0;
            report();
          }
          if (meter.isConnected) frame = view.requestAnimationFrame(tick);
        };
        if (isOn) frame = view.requestAnimationFrame(tick);
      });
      stage.append(meter);
    },
    code: "s.paneContentResizeDebounce = 100; // default\ns.addEventListener('war-pane-content-resize', ({ detail }) => {\n  redraw(detail.paneId, detail.width, detail.height);\n});\n// for heavy content: { type: 'split', resizeMode: 'ghost' }",
  },
);
