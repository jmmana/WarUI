import { dashboardCreateHoldTracker } from '@warlockcode/warui-core';
import { dashboardExample, num, sel, statusLine, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A03-F10',
  title: 'Press-and-Hold Delay',
  description: 'P1` `baseline`',
  expectedBehavior: 'The helper returns the result the dashboard uses while dragging.',
  controls: [num('delay', 'delay ms', 300, 0, 1000), num('held', 'held ms', 200, 0, 1000), num('move', 'moved px', 0, 0, 30)],
  api: [{ kind: 'Function', name: 'dashboardCreateHoldTracker', type: '(...) => result', description: 'Pure drag helper exported from the core package.' }],
  code: `dashboardCreateHoldTracker(Number(v.delay), 8).advance(Number(v.held), Number(v.move), 0)`,
  render(target, v, doc) {
    const r = dashboardCreateHoldTracker(Number(v.delay), 8).advance(Number(v.held), Number(v.move), 0);
    target.append(statusLine(doc, `hold ${r.status}`));
  },
});
