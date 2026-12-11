import { dashboardHandleHitArea } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, sel } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A04-F17',
  title: 'Handle hit area and touch targets',
  description: 'A handle\'s hit area can be configured independently of its visual size. On coarse pointers the default hit area is at least 24 CSS px, with an optional 44px target. This prevents hard-to-grab handles on touch devices without cluttering the visuals.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [sel('pointer', 'pointer', ['mouse', 'touch', 'pen'])],
  api: [{ kind: 'Function', name: 'dashboardHandleHitArea', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `dashboardHandleHitArea(String(v.pointer))`,
  render(target, v, doc) {
    const r = dashboardHandleHitArea(String(v.pointer));
    target.append(statusLine(doc, `hit area ${r} px`));
  },
});
