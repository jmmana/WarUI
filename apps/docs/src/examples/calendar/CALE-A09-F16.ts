import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar } from '../../lib/calendar-demo.js';

const source = `{ id: 'days-off', defaults: { allDay: true, color: '#047857' }, events: [{ start: '2025-03-10' }] }`;

export default {
  featureId: "CALE-A09-F16",
  title: "Source-level event defaults",
  description: "defaults merges fields such as allDay, resourceIds or extendedProps under every event of a source.",
  expectedBehavior: "Every event of the source behaves as all-day because the default supplies allDay; the list shows the resulting value.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "defaults", type: "Partial<EventInput>", description: "Merged under each event of the source; event fields win." },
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { eventSources: [{ id: 'days-off', defaults: { allDay: true, color: '#047857', extendedProps: { kind: 'leave' } }, events: [{ id: 'a', title: 'Leave A', start: day(1) }, { id: 'b', title: 'Leave B', start: day(3, 'T09:00') }] }] }));
    const out = doc.createElement('ul');
    for (const e of calendar.getEvents({ start: new Date(d.getFullYear(), d.getMonth() - 1, 1), end: new Date(d.getFullYear(), d.getMonth() + 2, 1) })) out.append(Object.assign(doc.createElement('li'), { textContent: `${e.title}: allDay=${e.allDay}, kind=${String(e.extendedProps['kind'])}` }));
    target.append(out);
  },
} satisfies Example;
