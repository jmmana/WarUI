import { dashboardCreateSyncGuard } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, sel } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A06-F25',
  title: 'Cross-Tab and Cross-Instance Sync',
  description: 'Optionally keeps the same dashboard in sync across browser tabs, or across instances that use the same key, by subscribing to adapter change notifications. Remote changes apply without echoing back to their source, and a policy controls what happens during an active local edit.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [sel('source', 'message from', ['other tab', 'this tab'])],
  api: [{ kind: 'Function', name: 'dashboardCreateSyncGuard', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `dashboardCreateSyncGuard('this tab').receive({ source: String(v.source), key: 'k', revision: 2 }, 'k')`,
  render(target, v, doc) {
    const r = dashboardCreateSyncGuard('this tab').receive({ source: String(v.source), key: 'k', revision: 2 }, 'k');
    target.append(statusLine(doc, `remote change: ${r}`));
  },
});
