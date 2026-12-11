import { createMemoryStorage, createPersistence, serializeLayout, storageAdapter } from '@warlockcode/warui-core';
import { dashboardExample, editedPanels, lines, sel, statusLine } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A06-F08',
  title: 'Session storage persistence adapter',
  description: 'The same adapter contract over a session-scoped store: data lives for the tab session only.',
  expectedBehavior: 'The layout survives within the session store and is gone when the store is cleared (a new session).',
  controls: [sel('session', 'Session', ['same session', 'new session'])],
  api: [{ kind: 'Function', name: 'storageAdapter', type: '(storage) => PersistenceAdapter', description: 'Use window.sessionStorage in an app.' }],
  code: `createPersistence({ adapter: storageAdapter(window.sessionStorage), key: 'dashboard' });`,
  render(target, v, doc) {
    const store = createMemoryStorage();
    const p1 = createPersistence({ adapter: storageAdapter(store), key: 'dashboard', mode: 'manual' });
    target.append(statusLine(doc, 'Loading...'));
    void (async () => {
      p1.request(serializeLayout(editedPanels).document);
      await p1.flush();
      const next = v.session === 'new session' ? createPersistence({ adapter: storageAdapter(createMemoryStorage()), key: 'dashboard' }) : createPersistence({ adapter: storageAdapter(store), key: 'dashboard' });
      const loaded = await next.load();
      target.replaceChildren(lines(doc, 'Result', [loaded ? `Restored ${loaded.panels.length} panels` : 'Nothing stored: default layout used']));
    })();
  },
});
