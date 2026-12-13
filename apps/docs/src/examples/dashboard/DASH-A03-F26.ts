import { dashboardCreateSpatialIndex } from '@warlockcode/warui-core';
import { dashboardExample, num, sel, statusLine, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A03-F26',
  title: 'High-Performance Dragging at Scale',
  description: 'P2` `beyond-baseline`',
  expectedBehavior: 'The helper returns the result the dashboard uses while dragging.',
  controls: [num('x', 'probe col', 1, 0, 40)],
  api: [{ kind: 'Function', name: 'dashboardCreateSpatialIndex', type: '(...) => result', description: 'Pure drag helper exported from the core package.' }],
  code: `dashboardCreateSpatialIndex(Array.from({ length: 300 }, (_, i) => ({ id: \`p\${i}\`, x: (i % 20) * 2, y: Math.floor(i / 20) * 2, w: 2, h: 2 }))).query({ x: Number(v.x), y: 1, w: 2, h: 2 })`,
  render(target, v, doc) {
    const r = dashboardCreateSpatialIndex(Array.from({ length: 300 }, (_, i) => ({ id: `p${i}`, x: (i % 20) * 2, y: Math.floor(i / 20) * 2, w: 2, h: 2 }))).query({ x: Number(v.x), y: 1, w: 2, h: 2 });
    target.append(statusLine(doc, `${r.length} candidates of 300`));
  },
});
