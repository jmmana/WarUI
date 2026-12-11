import { computeGeometry, pixelToCell, snapToCell } from '@warlockcode/warui-core';
import { dashboardExample, lines, num, sampleItems, geometryMap } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A01-F26',
  title: 'Coordinate conversion utilities and hit testing',
  description: 'Convert between pixels and grid cells and find which cell or item sits under a point.',
  expectedBehavior: 'pixelToCell returns the cell under a point, or undefined over a gutter, padding or outside the grid. snapToCell always returns the nearest cell. itemPixelRect is the inverse for items.',
  controls: [num('px', 'Pointer x (px)', 130, 0, 600), num('py', 'Pointer y (px)', 40, 0, 300)],
  api: [
    { kind: 'Function', name: 'pixelToCell', type: '(geometry, px, py) => { x, y } | undefined', description: 'Hit test.' },
    { kind: 'Function', name: 'snapToCell', type: '(geometry, px, py) => { x, y }', description: 'Nearest cell for a drop point.' },
    { kind: 'Function', name: 'itemPixelRect', type: '(geometry, item) => PixelRect', description: 'Pixel rectangle of an item.' },
  ],
  code: `const g = computeGeometry({ width: 600, columns: 12, gap: 8, rowHeight: 40 });
pixelToCell(g, 130, 40); // { x: 2, y: 0 } or undefined in a gutter
snapToCell(g, 130, 40);`,
  render(target, v, doc) {
    const g = computeGeometry({ width: 600, columns: 12, gap: 8, rowHeight: 40 });
    const px = Number(v.px);
    const py = Number(v.py);
    const hit = pixelToCell(g, px, py);
    const snap = snapToCell(g, px, py);
    const owner = hit && sampleItems.find((i) => hit.x >= i.x && hit.x < i.x + i.w && hit.y >= i.y && hit.y < i.y + i.h);
    target.append(
      geometryMap(doc, g, sampleItems, 'Grid', { overlay: true }),
      lines(doc, 'Result', [`pixelToCell: ${hit ? `x ${hit.x}, y ${hit.y}` : 'undefined (gutter or outside)'}`, `Item under pointer: ${owner?.id ?? 'none'}`, `snapToCell: x ${snap.x}, y ${snap.y}`]),
    );
  },
});
