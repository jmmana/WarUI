import { createLayoutEngine } from '@warlockcode/warui-core';
import { dashboardExample, dense, geometryMap, lines, miniGeometry, num, sel } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A01-F16',
  title: 'Collision mode: push (displacement cascade)',
  description: 'Moving or resizing into occupied space pushes the colliding items out of the way, cascading until no overlap remains.',
  expectedBehavior: 'The cascade resolves fully in one step and is reported as one change with the displaced ids. Pushed items move the minimum distance along pushDirection; auto picks the smaller move, ties go down.',
  controls: [sel('item', 'Move item', ['A', 'B', 'C', 'D', 'E', 'F'], 'A'), num('x', 'To x', 4, 0, 11), num('y', 'To y', 0, 0, 6), sel('direction', 'pushDirection', ['down', 'right', 'auto'])],
  api: [
    { kind: 'Option', name: 'collisionMode', type: "'push'", description: 'Default mode.' },
    { kind: 'Option', name: 'pushDirection', type: "'down' | 'right' | 'auto'", description: 'Axis along which blockers move.' },
    { kind: 'Method', name: 'apply({ type: "move" | "resize" })', type: 'LayoutOperation', description: 'Applies the change and returns the layout.' },
  ],
  code: `const engine = createLayoutEngine({ columns: 12, collisionMode: 'push', pushDirection: 'auto', layout });
engine.apply({ type: 'move', id: 'A', x: 4, y: 0 });`,
  render(target, v, doc) {
    const direction = (['down', 'right', 'auto'] as const).find((d) => d === v.direction) ?? 'down';
    const engine = createLayoutEngine({ columns: 12, collisionMode: 'push', pushDirection: direction, layout: dense });
    const before = engine.getLayout();
    const { layout } = engine.apply({ type: 'move', id: String(v.item), x: Number(v.x), y: Number(v.y) });
    const displaced = layout.filter((i) => { const b = before.find((o) => o.id === i.id); return b && (b.x !== i.x || b.y !== i.y) && i.id !== v.item; }).map((i) => i.id);
    target.append(
      geometryMap(doc, miniGeometry(), before, 'Before'),
      geometryMap(doc, miniGeometry(), layout, 'After'),
      lines(doc, 'layoutChange', [`moved: ${v.item}`, `displaced: ${displaced.join(', ') || 'none'}`]),
    );
  },
});
