import { dashboardCreateBreakpointScope } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, num } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A05-F27',
  title: 'Nested and Multiple Independent Dashboards',
  description: 'Several dashboards on one page, or a dashboard nested inside another dashboard\'s panel, each resolve breakpoints from their own container, with no shared global state. This makes composite and embedded dashboards work correctly.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [num('a', 'dashboard A width', 1300, 0, 2000), num('b', 'dashboard B width', 400, 0, 2000)],
  api: [{ kind: 'Function', name: 'dashboardCreateBreakpointScope', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `(() => { const a = dashboardCreateBreakpointScope({ sm: 0, md: 768, lg: 1200 }); const b = dashboardCreateBreakpointScope({ sm: 0, md: 768, lg: 1200 }); a.resize(Number(v.a)); b.resize(Number(v.b)); return [a.current(), b.current()]; })()`,
  render(target, v, doc) {
    const r = (() => { const a = dashboardCreateBreakpointScope({ sm: 0, md: 768, lg: 1200 }); const b = dashboardCreateBreakpointScope({ sm: 0, md: 768, lg: 1200 }); a.resize(Number(v.a)); b.resize(Number(v.b)); return [a.current(), b.current()]; })();
    target.append(statusLine(doc, `A ${r[0]}, B ${r[1]}`));
  },
});
