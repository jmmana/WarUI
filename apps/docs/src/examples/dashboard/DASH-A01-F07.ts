import { computeGeometry } from '@warlockcode/warui-core';
import { dashboardExample, geometryMap, num, sampleItems, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A01-F07',
  title: 'Grid guide overlay',
  description: 'An optional overlay draws column tracks and row lines behind the items.',
  expectedBehavior: 'Track edges match item edges at every width. The overlay is aria-hidden, ignores pointer events and toggling it never re-resolves the layout.',
  controls: [toggle('showGrid', 'Show grid', true), toggle('rowLines', 'Row lines', true), num('width', 'Container width (px)', 960, 360, 960)],
  api: [
    { kind: 'Option', name: 'showGrid', type: 'boolean', description: 'Draws the guide overlay.' },
    { kind: 'Option', name: 'gridOverlay.showRowLines', type: 'boolean', description: 'Adds row lines.' },
  ],
  code: `const g = computeGeometry({ width, columns: 12, gap: 16, rowHeight: 50 });
// overlay rect for track i: x = g.columnOffsets[i], width = g.columnWidths[i]`,
  render(target, v, doc) {
    const g = computeGeometry({ width: Number(v.width), columns: 12, gap: 16, rowHeight: 50 });
    target.append(geometryMap(doc, g, sampleItems, 'Grid with guides', { overlay: Boolean(v.showGrid), rowLines: Boolean(v.rowLines), opacity: 0.1 }));
  },
});
