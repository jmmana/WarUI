import { bringDashboardItemToFront, renderOrder, resolveLayout, sendToBack, type LayoutItem } from '@warlockcode/warui-core';
import { dashboardExample, geometryMap, lines, miniGeometry, sel, toggle } from '../../lib/dashboard-demo.js';

const base: LayoutItem[] = [
  { id: 'map', label: 'Map', x: 0, y: 0, w: 8, h: 5, z: 0 },
  { id: 'legend', label: 'Legend', x: 6, y: 0, w: 4, h: 2, z: 1, allowOverlap: true },
];

export default dashboardExample({
  featureId: 'DASH-A01-F18',
  title: 'Overlap allowance and stacking order',
  description: 'allowOverlap, globally or per item, lets items share cells, ordered by z.',
  expectedBehavior: 'An overlap is allowed when at least one of the two items allows it, or the global flag is set. Render order is (z, input index) and is applied with CSS z-index, never by reordering the DOM. Disabling overlap resolves it with the collision mode.',
  controls: [toggle('global', 'Global allowOverlap'), toggle('legend', 'Legend allowOverlap', true), sel('action', 'Stacking', ['none', 'legend to back', 'map to front'])],
  api: [
    { kind: 'Field', name: 'item.allowOverlap', type: 'boolean', description: 'Per-item overlap permission.' },
    { kind: 'Field', name: 'item.z', type: 'number', description: 'Stacking order.' },
    { kind: 'Function', name: 'bringDashboardItemToFront / sendToBack', type: '(layout, id) => LayoutItem[]', description: 'Adjusts z.' },
  ],
  code: `bringDashboardItemToFront(layout, 'map');
renderOrder(layout); // (z, input index)`,
  render(target, v, doc) {
    let items = base.map((i) => (i.id === 'legend' ? { ...i, allowOverlap: Boolean(v.legend) } : { ...i }));
    if (v.action === 'legend to back') items = sendToBack(items, 'legend');
    if (v.action === 'map to front') items = bringDashboardItemToFront(items, 'map');
    const out = resolveLayout(items, { columns: 12, compact: 'none', allowOverlap: Boolean(v.global) });
    target.append(
      geometryMap(doc, miniGeometry(), out, 'Layout', { opacity: 0.3 }),
      lines(doc, 'Render order', renderOrder(out).map((i) => `${i.id} (z ${i.z ?? 0}) at y ${i.y}`)),
    );
  },
});
