import { resetBreakpointLayout, setBreakpointLayout, stringifyDashboardLayout as stringifyLayout, type LayoutDocument } from '@warlockcode/warui-core';
import { dashboardExample, docPanels, editedPanels, pre, sel } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A06-F24',
  title: 'Per-breakpoint layout persistence',
  description: 'Edits are stored under the active breakpoint; derived breakpoints are not persisted until edited.',
  expectedBehavior: 'Editing at md stores only md. resetLayout accepts a breakpoint to clear just that entry, or none to clear all.',
  controls: [sel('edit', 'Edit at', ['none', 'md', 'sm']), sel('reset', 'Reset', ['none', 'md', 'all'])],
  api: [{ kind: 'Function', name: 'setBreakpointLayout / resetBreakpointLayout', type: '(doc, breakpoint, panels) => doc', description: 'Per-breakpoint storage.' }],
  code: `doc = setBreakpointLayout(doc, 'md', panels); doc = resetBreakpointLayout(doc, 'md');`,
  render(target, v, doc) {
    let d: LayoutDocument = { version: 2, panels: docPanels };
    if (v.edit !== 'none') d = setBreakpointLayout(d, String(v.edit), editedPanels);
    if (v.reset === 'md') d = resetBreakpointLayout(d, 'md');
    if (v.reset === 'all') d = resetBreakpointLayout(d);
    target.append(pre(doc, 'Document', stringifyLayout({ ...d, panels: d.panels.slice(0, 1) }, true)));
  },
});
