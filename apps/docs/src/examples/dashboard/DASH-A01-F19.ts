import { createLayoutEngine, type LayoutItem } from '@warlockcode/warui-core';
import { dashboardExample, geometryMap, lines, miniGeometry, num, sel, toggle } from '../../lib/dashboard-demo.js';

const items: LayoutItem[] = [
  { id: 'banner', x: 0, y: 0, w: 12, h: 1, static: true },
  { id: 'ad', x: 8, y: 2, w: 4, h: 2, static: true },
  { id: 'A', x: 0, y: 1, w: 4, h: 2 },
  { id: 'B', x: 4, y: 1, w: 4, h: 2 },
  { id: 'C', x: 0, y: 3, w: 8, h: 1 },
];

export default dashboardExample({
  featureId: 'DASH-A01-F19',
  title: 'Static (pinned) items as collision obstacles',
  description: 'Static items never move or resize and act as obstacles for compaction and pushes.',
  expectedBehavior: 'Compaction flows around static items. A moving item requested onto a static one is relocated by the collision mode; the static item keeps its coordinates.',
  controls: [toggle('adStatic', 'Ad slot static', true), sel('compact', 'compactType', ['vertical', 'none']), num('x', 'Move B to x', 9, 0, 11), num('y', 'Move B to y', 2, 0, 6)],
  api: [{ kind: 'Field', name: 'item.static', type: 'boolean', description: 'Pins the item as an obstacle.' }],
  code: `{ id: 'ad', x: 8, y: 2, w: 4, h: 2, static: true }
engine.apply({ type: 'move', id: 'B', x: 9, y: 2 }); // B jumps past the obstacle`,
  render(target, v, doc) {
    const layout = items.map((i) => (i.id === 'ad' ? { ...i, static: Boolean(v.adStatic) } : i));
    const engine = createLayoutEngine({ columns: 12, compact: v.compact === 'none' ? 'none' : 'vertical', layout });
    const r = engine.apply({ type: 'move', id: 'B', x: Number(v.x), y: Number(v.y) });
    const ad = r.layout.find((i) => i.id === 'ad');
    target.append(
      geometryMap(doc, miniGeometry(), r.layout, 'Result'),
      lines(doc, 'Check', [`ad at x ${ad?.x}, y ${ad?.y}${v.adStatic ? ' (unchanged)' : ''}`, ...r.layout.filter((i) => !i.static).map((i) => `${i.id}: x ${i.x}, y ${i.y}`)]),
    );
  },
});
