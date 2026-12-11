import { dashboardCreateReflowScheduler } from '@warlockcode/warui-core';
import { dashboardExample, num, sel, statusLine, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A03-F16',
  title: 'Live vs Deferred Reflow',
  description: 'P0` `baseline`',
  expectedBehavior: 'The helper returns the result the dashboard uses while dragging.',
  controls: [sel('mode', 'mode', ['live', 'deferred']), num('delay', 'debounce ms', 0, 0, 500)],
  api: [{ kind: 'Function', name: 'dashboardCreateReflowScheduler', type: '(...) => result', description: 'Pure drag helper exported from the core package.' }],
  code: `(() => { let applied = 0; const s = dashboardCreateReflowScheduler(String(v.mode) as 'live' | 'deferred', Number(v.delay), { set: () => 1, clear: () => undefined }, () => { applied += 1; }); return { result: s.request({ x: 1, y: 1 }), applied }; })()`,
  render(target, v, doc) {
    const r = (() => { let applied = 0; const s = dashboardCreateReflowScheduler(String(v.mode) as 'live' | 'deferred', Number(v.delay), { set: () => 1, clear: () => undefined }, () => { applied += 1; }); return { result: s.request({ x: 1, y: 1 }), applied }; })();
    target.append(statusLine(doc, `request ${r.result}, applied ${r.applied}`));
  },
});
