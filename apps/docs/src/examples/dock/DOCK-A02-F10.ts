import type { Example } from '../../lib/examples.js';
import type { ResizeMode } from '@warlockcode/warui-core';
import { createSplitView, type SplitView } from '../../lib/split-demo.js';

const source = `import { createSplitResizer } from '@warlockcode/warui-core';

const split = createSplitResizer({
  before: { id: 'grid', size: 200, minSize: 60 },
  after: { id: 'details', size: 280, minSize: 60 },
  resizeMode: 'ghost', // or 'live'
});

split.on('resize', (e) => console.log(e.sizes, e.isPreview));
split.on('resizeEnd', (e) => console.log('final', e.sizes, e.canceled));

// Pointer handling is up to the UI: feed the desired size of the first pane.
split.startDrag();
split.dragTo(240);                    // ghost: preview only, sizes unchanged
split.handleKeyDown('Escape');        // cancel and restore (or call endDrag())

split.resizeBy(10);                   // keyboard: always applies live
`;

function busy(ms: number): void {
  const end = performance.now() + ms;
  while (performance.now() < end) {
    /* simulate an expensive reflow */
  }
}

const modeOptions = [
  { value: 'live', label: 'Live' },
  { value: 'ghost', label: 'Ghost' },
] as const;

export default {
  featureId: 'DOCK-A02-F10',
  title: 'Live versus ghost resize mode',
  description:
    'In live mode panes reflow continuously during a drag. In ghost mode only a preview line moves and the panes resize once on release, which avoids expensive reflows in heavy panes.',
  expectedBehavior:
    'In ghost mode a translucent line follows the pointer and the panes do not change until release. In live mode the panes update every frame. Escape during a drag cancels it and restores the sizes in both modes. Keyboard resizing (arrow keys on the focused splitter) always applies live. The ghost line respects min and max sizes.',
  status: 'experimental',
  controls: [
    {
      name: 'leftMode',
      label: 'Left split mode',
      type: 'select',
      default: 'live',
      options: modeOptions,
    },
    {
      name: 'rightMode',
      label: 'Right split mode',
      type: 'select',
      default: 'ghost',
      options: modeOptions,
    },
    { name: 'heavy', label: 'Heavy content', type: 'checkbox', default: true },
    { name: 'fps', label: 'Show FPS meter', type: 'checkbox', default: true },
  ],
  api: [
    {
      kind: 'Option',
      name: 'resizeMode',
      type: "'live' | 'ghost'",
      description:
        'Resize mode of the split. The mode is locked at drag start; setMode() applies from the next drag.',
    },
    {
      kind: 'Event',
      name: 'resize',
      type: '{ sizes, isPreview, collapsePreviewId }',
      description:
        'Fires per move. In ghost mode isPreview is true and nothing has been applied.',
    },
    {
      kind: 'Event',
      name: 'resizeEnd',
      type: '{ sizes, canceled }',
      description: 'Fires once when a drag ends or is canceled with Escape.',
    },
    {
      kind: 'Method',
      name: 'getGhostPosition',
      type: '() => number | null',
      description:
        'Constrained (min, max, snap) position of the ghost line while a ghost drag runs.',
    },
    {
      kind: 'Theme token',
      name: '--war-splitter-ghost-color',
      description:
        'Color of the ghost line. The line is drawn above a shield that covers iframes and canvases during the drag.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const heavy = values.heavy === true;
    const row = doc.createElement('div');
    row.style.cssText = 'display:flex;flex-wrap:wrap;gap:1.5rem';

    const meters: { view: SplitView; out: HTMLOutputElement; frames: number; start: number }[] =
      [];

    const add = (key: string, title: string, mode: ResizeMode): void => {
      const section = doc.createElement('section');
      const heading = doc.createElement('h3');
      heading.textContent = `${title} (${mode})`;
      const view = createSplitView(doc, {
        orientation: 'horizontal',
        thickness: 140,
        before: { id: `${key}-grid`, size: 200, minSize: 60 },
        after: { id: `${key}-details`, size: 280, minSize: 60 },
        resizeMode: mode,
        onReflow: heavy ? () => busy(12) : undefined,
      });
      section.append(heading, view.element);
      if (values.fps === true) {
        const out = doc.createElement('output');
        out.textContent = 'FPS: drag the splitter';
        section.append(out);
        meters.push({ view, out, frames: 0, start: 0 });
      }
      row.append(section);
    };
    add('left', 'Left split', values.leftMode === 'ghost' ? 'ghost' : 'live');
    add('right', 'Right split', values.rightMode === 'ghost' ? 'ghost' : 'live');
    target.append(row);

    const win = doc.defaultView;
    if (win && meters.length > 0) {
      const tick = (now: number): void => {
        if (!target.isConnected) return;
        for (const meter of meters) {
          if (meter.view.resizer.isDragging()) {
            if (meter.start === 0) {
              meter.start = now;
              meter.frames = 0;
            }
            meter.frames += 1;
            const elapsed = now - meter.start;
            if (elapsed >= 250) {
              meter.out.textContent = `FPS: ${Math.round((meter.frames * 1000) / elapsed)}`;
            }
          } else {
            meter.start = 0;
          }
        }
        win.requestAnimationFrame(tick);
      };
      win.requestAnimationFrame(tick);
    }
  },
} satisfies Example;