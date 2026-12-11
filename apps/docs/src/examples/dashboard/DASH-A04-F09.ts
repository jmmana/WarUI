import { dashboardResizeCancel } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, num } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A04-F09',
  title: 'Cancel resize with Escape and revert',
  description: '**Scenario:** A user starts a resize, changes their mind, and presses Escape to restore the original layout.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [num('w', 'current width', 6, 1, 10)],
  api: [{ kind: 'Function', name: 'dashboardResizeCancel', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `dashboardResizeCancel({ x: 2, y: 2, w: 3, h: 2 }, { x: 2, y: 2, w: Number(v.w), h: 2 })`,
  render(target, v, doc) {
    const r = dashboardResizeCancel({ x: 2, y: 2, w: 3, h: 2 }, { x: 2, y: 2, w: Number(v.w), h: 2 });
    target.append(statusLine(doc, `reverted to ${JSON.stringify(r)}`));
  },
});
