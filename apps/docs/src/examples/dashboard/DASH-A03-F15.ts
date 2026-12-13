import { dashboardApplyBounds } from '@warlockcode/warui-core';
import { dashboardExample, num, sel, statusLine, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A03-F15',
  title: 'Bounded Movement',
  description: 'P1` `baseline`',
  expectedBehavior: 'The helper returns the result the dashboard uses while dragging.',
  controls: [num('x', 'x', 5, 0, 12), num('y', 'y', 9, 0, 12), num('rows', 'max rows', 8, 1, 12)],
  api: [{ kind: 'Function', name: 'dashboardApplyBounds', type: '(...) => result', description: 'Pure drag helper exported from the core package.' }],
  code: `dashboardApplyBounds({ x: Number(v.x), y: Number(v.y), w: 3, h: 2 }, { columns: 6, maxRows: Number(v.rows) })`,
  render(target, v, doc) {
    const r = dashboardApplyBounds({ x: Number(v.x), y: Number(v.y), w: 3, h: 2 }, { columns: 6, maxRows: Number(v.rows) });
    target.append(statusLine(doc, JSON.stringify(r)));
  },
});
