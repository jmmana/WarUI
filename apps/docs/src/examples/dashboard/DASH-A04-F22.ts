import { dashboardBreakpointLimits } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, sel } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A04-F22',
  title: 'Per-breakpoint resize constraints',
  description: 'Size constraints, handle sets and aspect ratios can differ per responsive breakpoint. Crossing a breakpoint re-applies the constraints for the new breakpoint without losing the stored layout of other breakpoints.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [sel('bp', 'breakpoint', ['lg', 'sm'])],
  api: [{ kind: 'Function', name: 'dashboardBreakpointLimits', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `dashboardBreakpointLimits({ minW: 2, maxW: 8 }, { sm: { maxW: 4 } }, String(v.bp))`,
  render(target, v, doc) {
    const r = dashboardBreakpointLimits({ minW: 2, maxW: 8 }, { sm: { maxW: 4 } }, String(v.bp));
    target.append(statusLine(doc, JSON.stringify(r)));
  },
});
