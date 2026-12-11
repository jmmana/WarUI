import { compactHorizontal, resolveLayout, type LayoutItem } from '@warlockcode/warui-core';
import { dashboardExample, geometryMap, lines, miniGeometry, sel } from '../../lib/dashboard-demo.js';

const tiles: LayoutItem[] = [
  { id: 'A', x: 2, y: 0, w: 2, h: 1 },
  { id: 'B', x: 6, y: 0, w: 3, h: 1 },
  { id: 'C', x: 4, y: 1, w: 2, h: 1 },
  { id: 'D', x: 9, y: 1, w: 3, h: 1 },
  { id: 'E', x: 1, y: 2, w: 4, h: 1 },
];

export default dashboardExample({
  featureId: 'DASH-A01-F14',
  title: 'Horizontal compaction',
  description: 'With compact horizontal items float left on their row band until they collide or reach x=0.',
  expectedBehavior: 'No item can move left by one column. y and h never change. Order is (x, y, id). Switching compactType re-resolves deterministically.',
  controls: [sel('compact', 'compactType', ['horizontal', 'vertical', 'none'])],
  api: [{ kind: 'Function', name: 'compactHorizontal', type: '(layout, columns) => LayoutItem[]', description: 'Floats items to the lowest free x.' }],
  code: `compactHorizontal(layout, 12); // x decreases, y unchanged`,
  render(target, v, doc) {
    const out =
      v.compact === 'horizontal'
        ? compactHorizontal(tiles, 12)
        : v.compact === 'vertical'
          ? resolveLayout(tiles, { columns: 12, compact: 'vertical' })
          : resolveLayout(tiles, { columns: 12, compact: 'none' });
    const g = miniGeometry();
    target.append(
      geometryMap(doc, g, tiles, 'Scattered tiles'),
      geometryMap(doc, g, out, `Result (${v.compact})`),
      lines(doc, 'Positions', out.map((i) => `${i.id}: x ${i.x}, y ${i.y}`)),
    );
  },
});
