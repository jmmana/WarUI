import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, toggle } from '../../lib/calendar-demo.js';

const source = `new WarCalendar(host, { dedupeEvents: true, eventSources: [a, b] });`;

export default {
  featureId: "CALE-A09-F25",
  title: "Cross-source deduplication",
  description: "With dedupeEvents on, events that share an id and start across sources are shown once.",
  expectedBehavior: "Both sources return the same meeting. Off: it appears twice. On: it appears once and the count drops.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Option", name: "dedupeEvents", type: "boolean", description: "Drops later duplicates by id and start." },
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
    const shared = { id: 'm1', title: 'Shared meeting', start: day(0, 'T10:00'), end: day(0, 'T11:00') };
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'day', eventSources: [{ id: 'a', events: [shared] }, { id: 'b', events: [shared, { id: 'm2', title: 'Only in B', start: day(0, 'T13:00') }] }] }));
    const out = doc.createElement('p');
    const report = () => { out.textContent = `getEvents(): ${calendar.getEvents().length}`; };
    report();
    target.append(toggle(doc, 'dedupeEvents', false, (c) => { calendar.setOptions({ dedupeEvents: c }); report(); }), out);
  },
} satisfies Example;
