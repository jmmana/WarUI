import { createMemoryStorage, createPersistence, serializeLayout, storageAdapter } from '@warlockcode/warui-core';
import { dashboardExample, docItems, editedPanels, lines, pre, statusLine } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A06-F07',
  title: 'Local storage persistence adapter',
  description: 'Layouts are written to a Storage-like object and loaded back on the next visit. The demo uses an in-memory Storage so it is safe to run anywhere.',
  expectedBehavior: 'After save and reload the saved layout is restored. With nothing saved the default layout is used.',
  controls: [{ name: 'key', label: 'Storage key', type: 'text', default: 'dashboard:v1' }],
  api: [{ kind: 'Function', name: 'storageAdapter', type: '(storage) => PersistenceAdapter', description: 'Use window.localStorage in an app.' }],
  code: `const p = createPersistence({ adapter: storageAdapter(window.localStorage), key: 'dashboard:v1', mode: 'manual' });
p.request(serializeLayout(items).document); await p.flush();
const saved = await p.load();`,
  render(target, v, doc) {
    const storage = createMemoryStorage();
    const p = createPersistence({ adapter: storageAdapter(storage), key: String(v.key), mode: 'manual' });
    target.append(statusLine(doc, 'Saving...'));
    void (async () => {
      p.request(serializeLayout(editedPanels).document);
      await p.flush();
      const loaded = await p.load();
      target.replaceChildren(statusLine(doc, `Saved and reloaded ${loaded?.panels.length ?? 0} panels (default has ${docItems.length})`), lines(doc, 'Keys', [String(v.key)]), pre(doc, 'Stored', storage.getItem(String(v.key)) ?? ''));
    })();
  },
});
