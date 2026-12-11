import { saveRemote, serializeLayout, stringifyDashboardLayout as stringifyLayout, type RemoteBackend } from '@warlockcode/warui-core';
import { dashboardExample, docItems, editedPanels, lines, sel, statusLine } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A06-F22',
  title: 'Conflict detection and resolution for remote saves',
  description: 'Each save carries the last known revision; a stale revision is a conflict resolved by a strategy.',
  expectedBehavior: 'prompt returns local, remote and their diff without discarding either. local overwrites; remote keeps the server copy.',
  controls: [sel('strategy', 'Strategy', ['prompt', 'local', 'remote'])],
  api: [{ kind: 'Event', name: 'persistenceConflict', type: '{ local, remote, diff }', description: 'A save met a newer revision.' }],
  code: `const r = await saveRemote(backend, key, local, knownRevision, { strategy: 'prompt' });
r.conflict?.diff; // LayoutDiff`,
  render(target, v, doc) {
    let revision = 5;
    let value = stringifyLayout(serializeLayout(editedPanels).document);
    const backend: RemoteBackend = {
      get: async () => ({ revision, value }),
      put: async (_k, next, expected) => { if (expected !== revision) throw { conflict: true }; value = next; return { revision: ++revision, value }; },
    };
    target.append(statusLine(doc, 'Saving...'));
    void saveRemote(backend, 'dash', serializeLayout(docItems).document, 3, { strategy: v.strategy as 'prompt' }).then((r) =>
      target.replaceChildren(statusLine(doc, `${r.status}${r.revision ? ` at revision ${r.revision}` : ''}`), lines(doc, 'Diff (local -> remote)', r.conflict ? [`added ${r.conflict.diff.added}`, `removed ${r.conflict.diff.removed}`, `moved ${r.conflict.diff.moved.map((m) => m.id)}`, `resized ${r.conflict.diff.resized.map((m) => m.id)}`] : ['no conflict payload'])),
    );
  },
});
