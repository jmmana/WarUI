import { createLayoutEngine, type LayoutItem } from '@warlockcode/warui-core';
import { dashboardExample, geometryMap, lines, miniGeometry, num, sel } from '../../lib/dashboard-demo.js';

const layout: LayoutItem[] = [
  { id: 'A', x: 0, y: 0, w: 4, h: 2 },
  { id: 'B', x: 6, y: 0, w: 4, h: 2 },
  { id: 'C', x: 0, y: 3, w: 6, h: 2 },
];

export default dashboardExample({
  featureId: 'DASH-A01-F17',
  title: 'Collision mode: block (reject conflicting changes)',
  description: 'In block mode a conflicting move is rejected or truncated to the nearest free position; other items never move.',
  expectedBehavior: 'reject keeps the item and reports changeRejected with the blockers. nearest uses the Manhattan-closest free position, ties by smaller y then smaller x.',
  controls: [sel('mode', 'collisionMode', ['block', 'push']), sel('behavior', 'blockBehavior', ['reject', 'nearest']), num('x', 'Move A to x', 5, 0, 8), num('y', 'Move A to y', 0, 0, 6)],
  api: [
    { kind: 'Option', name: 'blockBehavior', type: "'reject' | 'nearest'", description: 'What block mode does with a conflict.' },
    { kind: 'Event', name: 'changeRejected', type: '{ id, requested, reason, blockers }', description: 'Fires for a rejected change.' },
  ],
  code: `const r = createLayoutEngine({ columns: 12, collisionMode: 'block', blockBehavior: 'nearest', layout })
  .apply({ type: 'move', id: 'A', x: 5, y: 0 });
r.rejected; // { id, requested, reason: 'collision', blockers: ['B'] }`,
  render(target, v, doc) {
    const engine = createLayoutEngine({
      columns: 12,
      collisionMode: v.mode === 'push' ? 'push' : 'block',
      blockBehavior: v.behavior === 'nearest' ? 'nearest' : 'reject',
      layout,
    });
    const r = engine.apply({ type: 'move', id: 'A', x: Number(v.x), y: Number(v.y) });
    const a = r.layout.find((i) => i.id === 'A');
    target.append(
      geometryMap(doc, miniGeometry(), r.layout, 'Result'),
      lines(doc, 'Outcome', [`A at x ${a?.x}, y ${a?.y}`, r.rejected ? `changeRejected ${JSON.stringify(r.rejected)}` : 'accepted']),
    );
  },
});
