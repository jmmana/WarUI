import { resolveLayout, type LayoutItem } from '@warlockcode/warui-core';
import { dashboardExample, geometryMap, lines, miniGeometry, sel } from '../../lib/dashboard-demo.js';

const holes: LayoutItem[] = [
  { id: 'A', x: 0, y: 0, w: 4, h: 2 },
  { id: 'B', x: 4, y: 3, w: 4, h: 1 },
  { id: 'C', x: 8, y: 5, w: 4, h: 2 },
  { id: 'D', x: 0, y: 6, w: 6, h: 1 },
  { id: 'E', x: 6, y: 8, w: 3, h: 2 },
];

export default dashboardExample({
  featureId: 'DASH-A01-F13',
  title: 'Vertical compaction',
  description: 'With compact vertical every item floats up to the highest y where it does not collide.',
  expectedBehavior: 'After resolution no item can move up by one row without colliding. x and w never change. Items are processed in (y, x, id) order. Removing an item moves everything below it in one change.',
  controls: [sel('compact', 'compactType', ['vertical', 'none']), sel('remove', 'Remove item', ['(none)', 'A', 'B', 'C', 'D', 'E'])],
  api: [
    { kind: 'Option', name: 'compactType', type: "'vertical' | 'horizontal' | 'none'", description: 'Gravity applied after every change.' },
    { kind: 'Function', name: 'resolveLayout', type: '(layout, { columns, compact }) => LayoutItem[]', description: 'Pure resolution.' },
  ],
  code: `resolveLayout(layout, { columns: 12, compact: 'vertical' });`,
  render(target, v, doc) {
    const compact = v.compact === 'none' ? 'none' : 'vertical';
    const input = holes.filter((i) => i.id !== v.remove);
    const out = resolveLayout(input, { columns: 12, compact });
    const moved = out.filter((o) => input.find((i) => i.id === o.id)?.y !== o.y).map((o) => o.id);
    const g = miniGeometry();
    target.append(
      geometryMap(doc, g, input, 'Input'),
      geometryMap(doc, g, out, `Resolved (${compact})`),
      lines(doc, 'layoutChange', [moved.length ? `moved: ${moved.join(', ')}` : 'no item moved']),
    );
  },
});
