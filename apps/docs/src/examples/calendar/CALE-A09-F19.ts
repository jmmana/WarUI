import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar } from '../../lib/calendar-demo.js';

const source = `const id = calendar.addEventSource({ events });
calendar.removeEventSource(id);`;

export default {
  featureId: "CALE-A09-F19",
  title: "Adding and removing sources at runtime",
  description: "addEventSource and removeEventSource change the sources without rebuilding the calendar.",
  expectedBehavior: "Adding a source shows its events; removing it takes them away. Ids are listed below the calendar.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Method", name: "addEventSource(source)", type: "string", description: "Registers a source and returns its id." },
    { kind: "Method", name: "removeEventSource(id)", type: "boolean", description: "Removes a source and its events." },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const d = new Date(); const day = (n: number, t = ''): string => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}${t}`; };
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, {}));
    const out = doc.createElement('p');
    const report = () => { out.textContent = `sources: ${calendar.getEventSourceIds().join(', ') || 'none'}`; };
    report();
    let n = 0;
    target.append(action(doc, 'Add source', () => { n += 1; calendar.addEventSource({ id: `extra-${n}`, color: n % 2 ? '#1d4ed8' : '#047857', events: [{ id: `x${n}`, title: `Source ${n}`, start: day(n, 'T10:00') }] }); report(); }),
      action(doc, 'Remove last', () => { const ids = calendar.getEventSourceIds(); const last = ids.at(-1); if (last) calendar.removeEventSource(last); report(); }), out);
  },
} satisfies Example;
