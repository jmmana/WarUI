import { dashboardEditTargets } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, sel, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A05-F21',
  title: 'Breakpoint-Scoped Editing',
  description: 'When users drag or resize panels, changes apply only to the active breakpoint by default. Optionally, they can propagate to derived breakpoints. Desktop tweaks then don\'t silently wreck the hand-tuned mobile layout, yet single-layout users still see their edits everywhere.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [sel('active', 'active breakpoint', ['lg', 'md']), toggle('propagate', 'propagate', false)],
  api: [{ kind: 'Function', name: 'dashboardEditTargets', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `dashboardEditTargets(String(v.active), ['lg', 'md', 'sm'], new Set(['md', 'sm']), Boolean(v.propagate))`,
  render(target, v, doc) {
    const r = dashboardEditTargets(String(v.active), ['lg', 'md', 'sm'], new Set(['md', 'sm']), Boolean(v.propagate));
    target.append(statusLine(doc, `edit applies to ${r.join()}`));
  },
});
