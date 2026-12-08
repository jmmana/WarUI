import type { Example } from '../../lib/examples.js';
import { mountColumnDemo } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target, { layout: { maxPinnedRatio: 0.5, viewport: 800 } });\nlet from = '';\nc.after(() =>\n  c.gridEl.querySelectorAll<HTMLElement>('[role=\"columnheader\"]').forEach((cell) => (cell.draggable = true)),\n);\nconst zones = c.demo.box('Pin drop zones');\nc.gridEl.addEventListener('dragstart', (event) => (from = c.header(event) ?? ''));\nfor (const [side, label] of [['left', 'Pin left'], [null, 'Unpin'], ['right', 'Pin right']] as const) {\n  const zone = target.ownerDocument.createElement('button');\n  zone.type = 'button';\n  zone.className = 'wgd-btn';\n  zone.textContent = label;\n  zone.addEventListener('dragover', (event) => event.preventDefault());\n  zone.addEventListener('drop', () => from && c.layout.pin(from, side, 'pointer'));\n  zone.addEventListener('click', () => c.layout.pin(column.value, side, 'pointer'));\n  zones.append(zone);\n}\nconst column = c.picker('Column');";

export default {
  featureId: 'GRID-A08-F11',
  title: 'Pin by Dragging and Pinned Overflow Guard',
  description:
    'Users can pin a column by dragging its header into a pinned region. The grid also stops pinned regions from consuming the whole viewport. This makes pinning direct to use while keeping the centre region usable.',
  expectedBehavior:
    "Dragging a header onto a pinned region's drop zone pins the column at the drop position, and dragging it out unpins it. If the pinned width would exceed the ratio, the most recently pinned columns are unpinned. A pinnedOverflow event fires and a dismissible notice appears.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'gridOptions.allowDragToPin',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'gridOptions.maxPinnedWidthRatio',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Event',
      name: 'event:columnPinned',
      description: 'Specified surface; shown here with the headless kit.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const c = mountColumnDemo(target, {
      layout: { maxPinnedRatio: 0.5, viewport: 800 },
    });
    let from = '';
    c.after(() =>
      c.gridEl
        .querySelectorAll<HTMLElement>('[role="columnheader"]')
        .forEach((cell) => (cell.draggable = true)),
    );
    const zones = c.demo.box('Pin drop zones');
    c.gridEl.addEventListener(
      'dragstart',
      (event) => (from = c.header(event) ?? ''),
    );
    for (const [side, label] of [
      ['left', 'Pin left'],
      [null, 'Unpin'],
      ['right', 'Pin right'],
    ] as const) {
      const zone = target.ownerDocument.createElement('button');
      zone.type = 'button';
      zone.className = 'wgd-btn';
      zone.textContent = label;
      zone.addEventListener('dragover', (event) => event.preventDefault());
      zone.addEventListener(
        'drop',
        () => from && c.layout.pin(from, side, 'pointer'),
      );
      zone.addEventListener('click', () =>
        c.layout.pin(column.value, side, 'pointer'),
      );
      zones.append(zone);
    }
    const column = c.picker('Column');
  },
} satisfies Example;
