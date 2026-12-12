import { applyMaxRows, type LayoutItem, type MaxRowsPolicy } from '@warlockcode/warui-core';
import { dashboardExample, dense, geometryMap, lines, miniGeometry, num, sel } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A01-F21',
  title: 'Bounded grid (maxRows) and overflow policy',
  description: 'A grid with a row limit handles items that do not fit with an explicit policy.',
  expectedBehavior: 'reject leaves the item out and reports it, clip shrinks h to the rows that remain, extend keeps the item and lets the grid grow. Overflowing ids are always reported.',
  controls: [num('maxRows', 'maxRows', 3, 1, 8), sel('policy', 'overflowPolicy', ['reject', 'clip', 'extend'])],
  api: [
    { kind: 'Option', name: 'maxRows', type: 'number', description: 'Row limit.' },
    { kind: 'Option', name: 'overflowPolicy', type: "'reject' | 'clip' | 'extend'", description: 'Handling of items past the limit.' },
  ],
  code: `const { layout, overflow } = applyMaxRows(items, 3, 'clip');`,
  render(target, v, doc) {
    const policy = (['reject', 'clip', 'extend'] as const).find((p) => p === v.policy) as MaxRowsPolicy;
    const r = applyMaxRows(dense as LayoutItem[], Number(v.maxRows), policy);
    target.append(
      geometryMap(doc, miniGeometry(), r.layout, `maxRows ${v.maxRows}, ${policy}`),
      lines(doc, 'Overflow', [r.overflow.length ? r.overflow.join(', ') : 'none']),
    );
  },
});
