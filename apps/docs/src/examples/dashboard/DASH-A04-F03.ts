import { dashboardEnabledHandles } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A04-F03',
  title: 'Per-widget resize enablement and handle sets',
  description: 'The global resizable and resizeHandles options can be overridden per widget. This lets locked or decorative widgets refuse resizing, and lets narrow widgets expose only horizontal handles. The more specific setting always wins.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [toggle('resizable', 'resizable', true), toggle('static', 'static', false)],
  api: [{ kind: 'Function', name: 'dashboardEnabledHandles', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `dashboardEnabledHandles({ resizable: Boolean(v.resizable), static: Boolean(v.static), handles: ['se', 'e'] })`,
  render(target, v, doc) {
    const r = dashboardEnabledHandles({ resizable: Boolean(v.resizable), static: Boolean(v.static), handles: ['se', 'e'] });
    target.append(statusLine(doc, `handles: ${r.join() || 'none'}`));
  },
});
