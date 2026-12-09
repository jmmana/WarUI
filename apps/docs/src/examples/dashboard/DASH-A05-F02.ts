import { computeGeometry, resolveBreakpoint } from '@warlockcode/warui-core';
import { dashboardExample, geometryMap, num, sampleItems } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A05-F02',
  title: 'Per-breakpoint column counts',
  description: 'Each breakpoint has its own column count; items are fitted to the active one.',
  expectedBehavior: 'Resizing across a breakpoint changes the column count. Items wider than the grid are clamped to the column count.',
  controls: [num('width', 'Container width (px)', 800, 300, 1500)],
  api: [{ kind: 'Field', name: 'breakpoints[].columns', type: 'number', description: 'Columns at that breakpoint.' }],
  code: `const { columns } = resolveBreakpoint(width); computeGeometry({ width, columns });`,
  render(target, v, doc) {
    const width = Number(v.width);
    const bp = resolveBreakpoint(width);
    const g = computeGeometry({ width: Math.min(width, 900), columns: bp.columns, gap: 8, rowHeight: 30 });
    const fitted = sampleItems.map((i) => { const w = Math.min(i.w, bp.columns); return { ...i, w, x: Math.min(i.x, bp.columns - w) }; });
    target.append(geometryMap(doc, g, fitted, `${bp.name}: ${bp.columns} columns at ${width}px`));
  },
});
