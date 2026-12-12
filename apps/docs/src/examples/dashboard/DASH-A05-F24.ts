import { dashboardFocusAfterBreakpoint } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A05-F24',
  title: 'Focus Preservation Across Breakpoints',
  description: 'When the breakpoint changes, keyboard focus stays on the same panel or control, even if that element moves or is re-rendered. If the focused panel becomes hidden, focus moves to a predictable fallback. Keyboard users are never stranded at the top of the page.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [toggle('hidden', 'focused panel hidden', true)],
  api: [{ kind: 'Function', name: 'dashboardFocusAfterBreakpoint', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `dashboardFocusAfterBreakpoint('b', v.hidden ? ['a', 'c'] : ['a', 'b', 'c'], ['a', 'b', 'c'])`,
  render(target, v, doc) {
    const r = dashboardFocusAfterBreakpoint('b', v.hidden ? ['a', 'c'] : ['a', 'b', 'c'], ['a', 'b', 'c']);
    target.append(statusLine(doc, `focus on ${r}`));
  },
});
