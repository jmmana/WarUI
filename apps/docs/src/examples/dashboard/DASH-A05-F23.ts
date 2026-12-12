import { dashboardForcedBreakpointWidth } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, sel } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A05-F23',
  title: 'Forced Breakpoint Preview',
  description: 'Developers and end users can force the dashboard to render a specific breakpoint at the current container size, either constrained to that breakpoint\'s width or scaled. This allows previewing and editing a mobile layout from a desktop.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [sel('forced', 'forced', ['lg', 'md', 'sm']), sel('mode', 'mode', ['constrain', 'scale'])],
  api: [{ kind: 'Function', name: 'dashboardForcedBreakpointWidth', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `dashboardForcedBreakpointWidth(String(v.forced), { sm: 0, md: 768, lg: 1200 }, 600, String(v.mode) as 'scale')`,
  render(target, v, doc) {
    const r = dashboardForcedBreakpointWidth(String(v.forced), { sm: 0, md: 768, lg: 1200 }, 600, String(v.mode) as 'scale');
    target.append(statusLine(doc, JSON.stringify(r)));
  },
});
