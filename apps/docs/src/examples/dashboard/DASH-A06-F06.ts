import { createLayoutStore } from '@warlockcode/warui-core';
import { dashboardExample, docItems, editedPanels, geometryMap, lines, miniGeometry, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A06-F06',
  title: 'Reset to default layout',
  description: 'reset() restores defaultLayout and reports it as a reset change.',
  expectedBehavior: 'After editing, reset returns every panel to its default geometry in one commit with reason reset.',
  controls: [toggle('reset', 'Reset after editing', true)],
  api: [{ kind: 'Method', name: 'reset', type: '() => void', description: 'Restores defaultLayout.' }],
  code: `store.reset(); // onLayoutChange(defaultLayout, { reason: 'reset', phase: 'commit' })`,
  render(target, v, doc) {
    const events: string[] = [];
    const store = createLayoutStore({ defaultLayout: docItems.map((p) => ({ ...p })), onLayoutChange: (_n, m) => events.push(`${m.reason} [${m.panelIds}]`) });
    store.setLayout(editedPanels, 'api');
    if (v.reset) store.reset();
    target.append(geometryMap(doc, miniGeometry(), store.getLayout(), 'Dashboard'), lines(doc, 'Events', events));
  },
});
