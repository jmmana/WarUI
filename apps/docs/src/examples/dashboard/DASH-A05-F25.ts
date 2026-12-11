import { dashboardInitialBreakpoint } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, num } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A05-F25',
  title: 'Initial Breakpoint Hint for Server Rendering',
  description: 'Apps can supply an initial breakpoint hint, for example derived from a client-hints header or a saved preference, so that the first render already uses the right layout. This avoids a visible layout flash when the dashboard is server-rendered or hydrated.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [num('hint', 'client width hint', 900, 0, 2000)],
  api: [{ kind: 'Function', name: 'dashboardInitialBreakpoint', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `dashboardInitialBreakpoint(Number(v.hint), { sm: 0, md: 768, lg: 1200 }, 'sm')`,
  render(target, v, doc) {
    const r = dashboardInitialBreakpoint(Number(v.hint), { sm: 0, md: 768, lg: 1200 }, 'sm');
    target.append(statusLine(doc, `first render uses ${r}`));
  },
});
