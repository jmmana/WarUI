import { diffDashboardLayouts as diffLayouts, summarizeDiff } from '@warlockcode/warui-core';
import { dashboardExample, docPanels, editedPanels, lines, sel } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A06-F26',
  title: 'Layout diffing utility',
  description: 'Compares two layouts and lists added, removed, moved and resized panels in a stable order.',
  expectedBehavior: 'Comparing a layout with itself gives an empty diff. A panel that moved and resized is listed in both lists. The plain-language summary can be localized through message overrides.',
  controls: [sel('compare', 'Compare with', ['edited layout', 'itself'])],
  api: [{ kind: 'Function', name: 'diffLayouts / summarizeDiff', type: '(a, b) => LayoutDiff / (diff, messages?) => string[]', description: 'Diff and summary.' }],
  code: `const diff = diffLayouts(before, after); summarizeDiff(diff);`,
  render(target, v, doc) {
    const d = diffLayouts(docPanels, v.compare === 'itself' ? docPanels : editedPanels);
    target.append(lines(doc, 'Summary', summarizeDiff(d)), lines(doc, 'Counts', [`added ${d.added.length}`, `removed ${d.removed.length}`, `moved ${d.moved.length}`, `resized ${d.resized.length}`]));
  },
});
