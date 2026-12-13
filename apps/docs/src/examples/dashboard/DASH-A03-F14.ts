import { dashboardLockAxis } from '@warlockcode/warui-core';
import { dashboardExample, num, sel, statusLine, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A03-F14',
  title: 'Axis Locking',
  description: 'P2` `beyond-baseline`',
  expectedBehavior: 'The helper returns the result the dashboard uses while dragging.',
  controls: [sel('axis', 'axis', ['none', 'x', 'y', 'auto']), num('dx', 'dx', 30, -100, 100), num('dy', 'dy', 10, -100, 100)],
  api: [{ kind: 'Function', name: 'dashboardLockAxis', type: '(...) => result', description: 'Pure drag helper exported from the core package.' }],
  code: `dashboardLockAxis(Number(v.dx), Number(v.dy), String(v.axis) as 'x' | 'y' | 'auto' | 'none')`,
  render(target, v, doc) {
    const r = dashboardLockAxis(Number(v.dx), Number(v.dy), String(v.axis) as 'x' | 'y' | 'auto' | 'none');
    target.append(statusLine(doc, JSON.stringify(r)));
  },
});
