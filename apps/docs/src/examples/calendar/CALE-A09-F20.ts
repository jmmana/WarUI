import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, toggle } from '../../lib/calendar-demo.js';

const source = `calendar.setEventSourceVisible('team', false);`;

export default {
  featureId: "CALE-A09-F20",
  title: "Source visibility toggle without refetch",
  description: "setEventSourceVisible hides or shows a source instantly, keeping its loaded data.",
  expectedBehavior: "Unchecking a source hides its events with no new request; checking it shows them again. The request counter does not move.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Method", name: "setEventSourceVisible(id, visible)", type: "void", description: "Toggles a source without a refetch." },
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
    let requests = 0;
    const out = doc.createElement('p');
    const make = (id: string, offset: number, color: string) => ({ id, color, events: () => { requests += 1; out.textContent = `requests: ${requests}`; return [{ id: `${id}1`, title: `${id} event`, start: day(offset, 'T10:00') }]; } });
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { eventSources: [make('team', 0, '#1d4ed8'), make('personal', 1, '#047857')] }));
    out.textContent = `requests: ${requests}`;
    for (const id of ['team', 'personal']) target.append(toggle(doc, id, true, (c) => calendar.setEventSourceVisible(id, c)));
    target.append(out);
  },
} satisfies Example;
