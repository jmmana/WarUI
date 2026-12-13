import { dashboardCreateDragSession } from '@warlockcode/warui-core';
import { dashboardExample, num, sel, statusLine, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A03-F22',
  title: 'Multi-Pointer and Interruption Robustness',
  description: 'P1` `baseline`',
  expectedBehavior: 'The helper returns the result the dashboard uses while dragging.',
  controls: [sel('reason', 'interruption', ['pointercancel', 'lostcapture', 'blur', 'hidden', 'unmount'])],
  api: [{ kind: 'Function', name: 'dashboardCreateDragSession', type: '(...) => result', description: 'Pure drag helper exported from the core package.' }],
  code: `(() => { const s = dashboardCreateDragSession(); s.begin(1); const second = s.begin(2); return { second, end: s.end(String(v.reason) as 'blur') }; })()`,
  render(target, v, doc) {
    const r = (() => { const s = dashboardCreateDragSession(); s.begin(1); const second = s.begin(2); return { second, end: s.end(String(v.reason) as 'blur') }; })();
    target.append(statusLine(doc, `second pointer accepted: ${r.second}, commit: ${r.end?.commit}`));
  },
});
