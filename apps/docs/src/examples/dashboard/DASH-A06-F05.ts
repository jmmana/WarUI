import { createLayoutStore, type ChangeMeta, type ChangePhase, type DashboardChangeReason as ChangeReason } from '@warlockcode/warui-core';
import { dashboardExample, docItems, lines, sel } from '../../lib/dashboard-demo.js';

const reasons: ChangeReason[] = ['drag', 'resize', 'api', 'preset', 'reset', 'sync'];

export default dashboardExample({
  featureId: 'DASH-A06-F05',
  title: 'Change metadata and commit phases',
  description: 'Every change carries a reason, a phase and the ids of panels whose geometry changed.',
  expectedBehavior: 'Preview events exist only for drag and resize. A commit lists the changed panels. A cancel reports the layout unchanged and no commit.',
  controls: [sel('reason', 'Reason', reasons, 'drag'), sel('phase', 'Phase', ['preview', 'commit', 'cancel'], 'commit')],
  api: [{ kind: 'Type', name: 'ChangeMeta', type: '{ reason, phase, panelIds }', description: 'Describes a change. Reasons form a closed enumeration.' }],
  code: `onLayoutChange(next, { reason: 'drag', phase: 'commit', panelIds: ['orders'] });`,
  render(target, v, doc) {
    const events: string[] = [];
    const store = createLayoutStore({ defaultLayout: docItems.map((p) => ({ ...p })), onLayoutChange: (_n, m: ChangeMeta) => events.push(JSON.stringify(m)) });
    store.setLayout(docItems.map((p) => (p.id === 'orders' ? { ...p, x: 9, y: 1 } : p)), v.reason as ChangeReason, v.phase as ChangePhase);
    target.append(lines(doc, 'Events', events.length ? events : ['No event: preview is only emitted for drag and resize']));
  },
});
