import { createPersistence, serializeLayout, type PersistenceAdapter } from '@warlockcode/warui-core';
import { dashboardExample, docItems, lines, statusLine } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A06-F23',
  title: 'Custom storage adapter contract',
  description: 'Any object with load, save and remove can back persistence, such as IndexedDB or a file.',
  expectedBehavior: 'The component only uses the three methods and awaits promises; synchronous adapters work too. The log shows each call.',
  controls: [{ name: 'key', label: 'Key', type: 'text', default: 'dash' }],
  api: [{ kind: 'Type', name: 'PersistenceAdapter', type: '{ load(key), save(key, value), remove(key) }', description: 'Sync or async.' }],
  code: `const adapter = { load: (k) => db.get(k), save: (k, v) => db.put(k, v), remove: (k) => db.delete(k) };`,
  render(target, v, doc) {
    const log: string[] = [];
    const db = new Map<string, string>();
    const adapter: PersistenceAdapter = {
      load: async (k) => (log.push(`load ${k}`), db.get(k) ?? null),
      save: async (k, value) => void (log.push(`save ${k} (${value.length} bytes)`), db.set(k, value)),
      remove: (k) => void (log.push(`remove ${k}`), db.delete(k)),
    };
    const p = createPersistence({ adapter, key: String(v.key), mode: 'manual' });
    target.append(statusLine(doc, 'Running...'));
    void (async () => {
      p.request(serializeLayout(docItems).document);
      await p.flush();
      await p.load();
      await adapter.remove(String(v.key));
      target.replaceChildren(lines(doc, 'Adapter calls', log));
    })();
  },
});
