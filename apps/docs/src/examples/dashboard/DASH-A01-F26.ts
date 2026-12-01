import { createGridGeometry } from '@warlockcode/warui-core';
import type { GridSnap, TrackSize } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { baseLayout, demoColumns } from '../../lib/layout-demo.js';

const source = `const geometry = createGridGeometry({
  columns: 12, width: 480, rowHeight: 32,
  gutter: 8, padding: 12, rtl: false, snap: 'floor',
  tracks, // for example [40, '1fr', ..., 40] or '3fr' weights
  items: () => engine.getLayout(),
});

// Pixels are relative to the container, in scrollable content space.
const box = container.getBoundingClientRect();
const hit = geometry.pixelToCell(event.clientX - box.left, event.clientY - box.top);
// hit: { x, y, inGutter } or null outside the tracks
geometry.cellToRect(hit.x, hit.y); // { left, top, width, height }
geometry.itemAtCell(hit.x, hit.y); // topmost item by z
geometry.itemsInRect({ x: 0, y: 0, w: 4, h: 2 });
// Limitation: with CSS transforms or scale on an ancestor,
// scale the offsets or supply your own container rect.`;

function trackPreset(name: string): TrackSize[] {
  return Array.from({ length: demoColumns }, (_, i): TrackSize => {
    if (name === 'fixed-edges') return i === 0 || i === demoColumns - 1 ? 40 : '1fr';
    if (name === 'weighted') return i < 2 ? '3fr' : '1fr';
    return '1fr';
  });
}

export default {
  featureId: 'DASH-A01-F26',
  title: 'Coordinate conversion utilities and hit testing',
  description:
    'A grid with fr tracks, gutters and padding. A live readout follows the pointer, and a highlight is drawn with cellToRect.',
  expectedBehavior:
    'The readout shows the cell (x, y), the item id under the pointer, and whether the pointer is in a gutter. The cellToRect highlight matches the pixel rect of the cell exactly.',
  status: 'experimental',
  controls: [
    { name: 'rtl', label: 'RTL', type: 'checkbox', default: false },
    { name: 'gutter', label: 'Gutter (px)', type: 'number', default: 8, min: 0 },
    {
      name: 'tracks',
      label: 'Track preset',
      type: 'select',
      default: 'equal',
      options: [
        { value: 'equal', label: '12 equal fr tracks' },
        { value: 'fixed-edges', label: 'Fixed 40px edge tracks' },
        { value: 'weighted', label: 'Weighted 3fr first columns' },
      ],
    },
    {
      name: 'snap',
      label: 'Snap mode',
      type: 'select',
      default: 'floor',
      options: [
        { value: 'floor', label: 'floor' },
        { value: 'nearest', label: 'nearest' },
      ],
    },
  ],
  api: [
    {
      kind: 'Function',
      name: 'createGridGeometry',
      type: '(options) => GridGeometry',
      description:
        'Builds converters from columns, width, row height, gutters, padding, fr tracks and RTL.',
    },
    {
      kind: 'Method',
      name: 'geometry.pixelToCell',
      type: '(px, py, snap?) => { x, y, inGutter } | null',
      description: 'Null outside the tracks. Gutter points use the snap mode.',
    },
    {
      kind: 'Method',
      name: 'geometry.cellToRect',
      type: '(x, y, w?, h?) => { left, top, width, height }',
      description: 'Pixel rectangle of a cell span, gutters included. x = 0 is the right edge in RTL.',
    },
    {
      kind: 'Method',
      name: 'geometry.itemAtCell',
      type: '(x, y) => item | undefined',
      description: 'Topmost item by z when overlap is allowed.',
    },
    {
      kind: 'Method',
      name: 'geometry.itemsInRect',
      type: '(rect) => items',
      description: 'Items intersecting a cell rectangle, bottom to top.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const width = 480;
    const padding = 12;
    const rtl = values.rtl === true;
    const snap: GridSnap = values.snap === 'nearest' ? 'nearest' : 'floor';
    const gutter = Math.max(0, Number(values.gutter) || 0);
    const geometry = createGridGeometry({
      columns: demoColumns,
      width,
      rowHeight: 32,
      gutter,
      padding,
      rtl,
      snap,
      tracks: trackPreset(String(values.tracks)),
      items: baseLayout,
    });
    const rows = Math.max(...baseLayout.map((i) => i.y + i.h));
    const lastRow = geometry.cellToRect(0, rows - 1);

    const stage = doc.createElement('div');
    stage.dir = rtl ? 'rtl' : 'ltr';
    stage.style.cssText = `position:relative;box-sizing:border-box;width:${width}px;height:${lastRow.top + lastRow.height + padding}px;outline:1px solid #666;touch-action:none`;
    for (const item of baseLayout) {
      const rect = geometry.cellToRect(item.x, item.y, item.w, item.h);
      const cell = doc.createElement('div');
      cell.textContent = item.id;
      cell.style.cssText = `position:absolute;box-sizing:border-box;left:${rect.left}px;top:${rect.top}px;width:${rect.width}px;height:${rect.height}px;background:#dbe7f5;border:1px solid #666;font-size:.75rem;overflow:hidden;color:#000`;
      stage.append(cell);
    }
    const highlight = doc.createElement('div');
    highlight.style.cssText =
      'position:absolute;box-sizing:border-box;pointer-events:none;outline:2px solid #c00;display:none';
    stage.append(highlight);

    const readout = doc.createElement('p');
    readout.setAttribute('aria-live', 'off');
    readout.textContent = 'Move the pointer over the grid';

    const update = (event: MouseEvent | null) => {
      const box = stage.getBoundingClientRect();
      const hit = event
        ? geometry.pixelToCell(event.clientX - box.left, event.clientY - box.top)
        : null;
      if (!hit) {
        highlight.style.display = 'none';
        readout.textContent = 'Pointer outside the grid cells';
        return;
      }
      const item = geometry.itemAtCell(hit.x, hit.y);
      const rect = geometry.cellToRect(hit.x, hit.y);
      readout.textContent = `cell (${hit.x}, ${hit.y}) | item: ${item ? item.id : 'none'} | gutter: ${hit.inGutter ? 'yes' : 'no'}`;
      highlight.style.cssText = `position:absolute;box-sizing:border-box;pointer-events:none;outline:2px solid #c00;left:${rect.left}px;top:${rect.top}px;width:${rect.width}px;height:${rect.height}px`;
    };
    stage.addEventListener('pointermove', update);
    stage.addEventListener('pointerleave', () => update(null));

    target.append(stage, readout);
  },
} satisfies Example;