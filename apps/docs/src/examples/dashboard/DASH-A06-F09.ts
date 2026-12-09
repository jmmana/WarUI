import { createMemoryStorage, createPersistence, serializeLayout, storageAdapter, type Timers } from '@warlockcode/warui-core';
import { dashboardExample, editedPanels, lines, num, sel } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A06-F09',
  title: 'Save timing: debounce and manual save',
  description: 'Debounce writes once per quiet period; manual never writes by itself; flush writes immediately.',
  expectedBehavior: 'Ten rapid changes in debounce mode produce exactly one write after the delay. Manual mode writes nothing until flush() is called. persistenceSaved fires after each write.',
  controls: [sel('mode', 'Mode', ['debounce', 'manual']), num('changes', 'Rapid changes', 10, 1, 50), sel('flush', 'flush()', ['not called', 'called'])],
  api: [{ kind: 'Option', name: 'mode', type: "'debounce' | 'manual'", description: 'Save timing.' }, { kind: 'Method', name: 'flush', type: '() => Promise<void>', description: 'Writes pending state now.' }, { kind: 'Event', name: 'persistenceSaved', type: '(document)', description: 'After each write.' }],
  code: `const p = createPersistence({ adapter, key, mode: 'debounce', delay: 300, onSaved });
p.request(doc); // repeated calls collapse into one write`,
  render(target, v, doc) {
    const queue: (() => void)[] = [];
    const timers: Timers = { set: (f) => (queue.push(f), queue.length), clear: () => queue.pop() };
    const saved: string[] = [];
    const p = createPersistence({ adapter: storageAdapter(createMemoryStorage()), key: 'k', mode: v.mode === 'manual' ? 'manual' : 'debounce', timers, onSaved: (d) => saved.push(`persistenceSaved with ${d.panels.length} panels`) });
    for (let i = 0; i < Number(v.changes); i++) p.request(serializeLayout(editedPanels).document);
    for (const f of queue.splice(0)) f();
    const show = () => target.replaceChildren(lines(doc, 'State', [`Writes: ${p.writes()}`, `Pending: ${p.pending()}`, ...saved]));
    if (v.flush === 'called') void p.flush().then(show);
    else show();
  },
});
