import { dashboardDragCell } from '@warlockcode/warui-core';
import { dashboardExample, num, sel, statusLine, toggle, miniGeometry } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A03-F01',
  title: 'Basic Pointer Drag to Reposition a Panel',
  description: 'P0` `baseline`',
  expectedBehavior: 'The helper returns the result the dashboard uses while dragging.',
  controls: [num('dx', 'dx px', 100, -600, 600), num('dy', 'dy px', 0, -300, 300)],
  api: [{ kind: 'Function', name: 'dashboardDragCell', type: '(...) => result', description: 'Pure drag helper exported from the core package.' }],
  code: `dashboardDragCell(miniGeometry(), { x: 0, y: 0, w: 2, h: 1 }, Number(v.dx), Number(v.dy))`,
  render(target, v, doc) {
    const r = dashboardDragCell(miniGeometry(), { x: 0, y: 0, w: 2, h: 1 }, Number(v.dx), Number(v.dy));
    target.append(statusLine(doc, `cell ${JSON.stringify(r)}`));
  },
});
