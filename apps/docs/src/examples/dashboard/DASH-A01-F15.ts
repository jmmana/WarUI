import { createLayoutEngine, type LayoutItem } from '@warlockcode/warui-core';
import { dashboardExample, geometryMap, lines, miniGeometry, num, sel, statusLine } from '../../lib/dashboard-demo.js';

const frame: LayoutItem[] = [
  { id: 'top', x: 0, y: 0, w: 12, h: 1 },
  { id: 'left', x: 0, y: 3, w: 2, h: 3 },
  { id: 'right', x: 10, y: 3, w: 2, h: 3 },
];

export default dashboardExample({
  featureId: 'DASH-A01-F15',
  title: 'Free placement (no compaction)',
  description: 'With compactType none items stay exactly where they are placed and holes are preserved.',
  expectedBehavior: 'Placing a 2x2 item at a free cell puts it exactly there. Placing on an occupied cell defers to collisionMode. Existing holes never close.',
  controls: [sel('compact', 'compactType', ['none', 'vertical']), num('x', 'Cell x', 5, 0, 11), num('y', 'Cell y', 4, 0, 10)],
  api: [{ kind: 'Option', name: 'compactType', type: "'none'", description: 'Disables gravity; collisions are still resolved.' }],
  code: `const engine = createLayoutEngine({ columns: 12, compact: 'none', layout });
engine.apply({ type: 'add', item: { id: 'n', x: 5, y: 4, w: 2, h: 2 } });`,
  render(target, v, doc) {
    const engine = createLayoutEngine({ columns: 12, compact: v.compact === 'vertical' ? 'vertical' : 'none', layout: frame });
    const before = engine.getLayout();
    const { layout } = engine.apply({ type: 'add', item: { id: 'new', x: Number(v.x), y: Number(v.y), w: 2, h: 2 } });
    const placed = layout.find((i) => i.id === 'new');
    const unchanged = before.every((b) => { const a = layout.find((i) => i.id === b.id); return a && a.x === b.x && a.y === b.y; });
    target.append(
      geometryMap(doc, miniGeometry(), layout, 'Layout'),
      statusLine(doc, `New item at x ${placed?.x}, y ${placed?.y}; existing items ${unchanged ? 'did not move' : 'moved'}`),
      lines(doc, 'Items', layout.map((i) => `${i.id}: x ${i.x}, y ${i.y}`)),
    );
  },
});
