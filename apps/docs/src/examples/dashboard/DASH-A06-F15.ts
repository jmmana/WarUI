import { reconcileLayout, serializeLayout } from '@warlockcode/warui-core';
import { dashboardExample, docPanels, editedPanels, geometryMap, lines, miniGeometry, sel } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A06-F15',
  title: 'Reconciliation of unknown and missing panels',
  description: 'A saved layout is reconciled with the panels the page knows about today.',
  expectedBehavior: 'Saved panels that no longer exist are dropped or retained untouched. New panels are added at their default position or at the first free spot. Panels never overlap.',
  controls: [sel('unknown', 'Unknown panels', ['drop', 'retain']), sel('missing', 'Missing panels', ['firstFit', 'defaultPosition'])],
  api: [{ kind: 'Function', name: 'reconcileLayout', type: '(saved, known, columns, options) => { panels, dropped, retained, added }', description: 'Reconciliation.' }, { kind: 'Event', name: 'layoutReconciled', type: '{ dropped, retained, added }', description: 'Fires after reconciliation.' }],
  code: `reconcileLayout(saved, knownPanels, 12, { unknown: 'drop', missing: 'firstFit' });`,
  render(target, v, doc) {
    const saved = serializeLayout(editedPanels).document.panels;
    const r = reconcileLayout(saved, docPanels, 12, { unknown: v.unknown === 'retain' ? 'retain' : 'drop', missing: v.missing === 'defaultPosition' ? 'defaultPosition' : 'firstFit' });
    target.append(geometryMap(doc, miniGeometry(), r.panels, 'Reconciled'), lines(doc, 'layoutReconciled', [`dropped: ${r.dropped.join(', ') || 'none'}`, `retained: ${r.retained.join(', ') || 'none'}`, `added: ${r.added.join(', ') || 'none'}`]));
  },
});
