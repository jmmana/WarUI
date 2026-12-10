import { diffDashboardLayouts as diffLayouts, resolveLayout, summarizeDiff } from '@warlockcode/warui-core';
import { dashboardExample, docPanels, editedPanels, geometryMap, lines, miniGeometry, sel } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A06-F27',
  title: 'Visual diff preview before applying a layout',
  description: 'Shows the current and the incoming layout side by side with a summary of what would change.',
  expectedBehavior: 'The preview never changes the dashboard. Apply commits the incoming layout, Cancel keeps the current one.',
  controls: [sel('decision', 'Decision', ['preview only', 'apply', 'cancel'])],
  api: [{ kind: 'Function', name: 'diffLayouts', type: '(a, b) => LayoutDiff', description: 'Drives the preview.' }],
  code: `const diff = diffLayouts(current, incoming); showPreview(current, incoming, summarizeDiff(diff));`,
  render(target, v, doc) {
    const incoming = resolveLayout(editedPanels, { columns: 12, compact: 'none' });
    const shown = v.decision === 'apply' ? incoming : docPanels;
    target.append(geometryMap(doc, miniGeometry(), docPanels, 'Current'), geometryMap(doc, miniGeometry(), incoming, 'Incoming'), lines(doc, 'Changes', summarizeDiff(diffLayouts(docPanels, incoming))), lines(doc, 'Dashboard now shows', [`${shown.map((p) => p.id).join(', ')}`]));
  },
});
