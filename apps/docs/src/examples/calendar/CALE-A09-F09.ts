import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, toggle } from '../../lib/calendar-demo.js';

const source = `new WarCalendar(host, { eventSources: [{ id: 'team', color: '#1d4ed8', events: teamEvents }, { id: 'holidays', color: '#047857', events: holidays }] });`;

export default {
  featureId: "CALE-A09-F09",
  title: "Multiple event sources",
  description: "Several sources, each with its own events and style, are merged into one calendar.",
  expectedBehavior: "Events of every source render together. Removing a source from the list removes only its events.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Option", name: "eventSources", type: "EventSourceInput[]", description: "Array of sources; each can carry events, url, ics or a function." },
    { kind: "Method", name: "getEventSourceIds()", type: "string[]", description: "Ids of the registered sources." },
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
    const sources = [
      { id: 'team', color: '#1d4ed8', events: [{ id: 't1', title: 'Team sync', start: day(0, 'T10:00') }, { id: 't2', title: 'Demo', start: day(2, 'T15:00') }] },
      { id: 'holidays', color: '#047857', events: [{ id: 'h1', title: 'Holiday', start: day(1) }] },
    ];
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { eventSources: sources }));
    const out = doc.createElement('p');
    const report = () => { out.textContent = `sources: ${calendar.getEventSourceIds().join(', ') || 'none'}`; };
    report();
    for (const s of sources) {
      target.append(toggle(doc, `${s.id} registered`, true, (c) => {
        calendar.setOptions({ eventSources: sources.filter((x) => (x.id === s.id ? c : calendar.getEventSourceIds().includes(x.id))) });
        report();
      }));
    }
    target.append(out);
  },
} satisfies Example;
