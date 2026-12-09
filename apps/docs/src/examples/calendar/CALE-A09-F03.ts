import type { Example } from '../../lib/examples.js';
import { WarCalendar, type WarCalendarEventInput } from '@warlockcode/warui';
import { choice, mountCalendar } from '../../lib/calendar-demo.js';

const source = `new WarCalendar(host, { view: 'day', timeZone: 'UTC', events: [{ start: '2025-03-10T09:00:00Z' }, { start: Date.UTC(2025, 2, 10, 9) }, { start: '2025-03-10T09:00' }] });`;

export default {
  featureId: "CALE-A09-F03",
  title: "Date input formats and time zone",
  description: "start and end accept ISO strings, Date objects and epoch milliseconds; floating strings follow the calendar timeZone.",
  expectedBehavior: "The events that express the same instant render in the same slot. Switching timeZone moves the floating event only.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Option", name: "timeZone", type: "'local' | 'UTC'", description: "Zone used to read floating strings and date-only values." },
    { kind: "Option", name: "dateParser", type: "(value: string) => Date | number | null", description: "Hook for non-ISO strings." },
    { kind: "Property", name: "startStr", type: "string", description: "ISO string written in the calendar zone." },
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
    const d = new Date(); const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const base = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 9);
    const events: WarCalendarEventInput[] = [
      { id: 'iso', title: 'ISO with offset', start: base.toISOString() },
      { id: 'epoch', title: 'epoch ms', start: base.getTime() },
      { id: 'date', title: 'Date object', start: new Date(base) },
      { id: 'floating', title: 'floating string', start: `${day}T09:00` },
    ];
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'day', events }));
    const out = doc.createElement('ul');
    const report = () => { out.textContent = ''; for (const e of calendar.getEvents()) out.append(Object.assign(doc.createElement('li'), { textContent: `${e.title}: ${e.startStr}` })); };
    report();
    target.append(choice(doc, 'timeZone', ['local', 'UTC'], 'local', (v) => { calendar.setOptions({ timeZone: v as 'local' | 'UTC' }); report(); }), out);
  },
} satisfies Example;
