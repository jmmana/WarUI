import type { Example } from '../../lib/examples.js';
import { WarCalendar, type WarCalendarEventInput } from '@warlockcode/warui';
import { mountCalendar, toggle } from '../../lib/calendar-demo.js';

const source = `const calendar = new WarCalendar(host, { view: 'week', defaultAllDay: null, events: [{ start: '2025-03-10' }, { start: '2025-03-10T09:00' }, { start: new Date(2025, 2, 11) }] });`;

export default {
  featureId: "CALE-A09-F02",
  title: "All-day flag and inference",
  description: "A date-only start implies an all-day event; an explicit allDay flag always wins; defaultAllDay covers inputs that cannot be inferred.",
  expectedBehavior: "Date-only inputs land in the all-day row, date-time inputs in time slots. Toggling defaultAllDay only changes events built from Date objects.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "allDay", type: "boolean", description: "Explicit flag; wins over inference." },
    { kind: "Option", name: "defaultAllDay", type: "boolean | null", description: "Used when the input kind cannot be inferred." },
    { kind: "Option", name: "allDaySlot", type: "boolean", description: "Shows the all-day row in the week and day views." },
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
    const events: WarCalendarEventInput[] = [
      { id: 'date-only', title: 'date-only string', start: day },
      { id: 'date-time', title: 'date-time string', start: `${day}T10:00` },
      { id: 'date-object', title: 'Date object', start: new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) },
      { id: 'explicit', title: 'explicit allDay:true', start: new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 15), allDay: true },
    ];
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'week', events }));
    const out = doc.createElement('ul');
    const report = () => { out.textContent = ''; for (const e of calendar.getEvents()) out.append(Object.assign(doc.createElement('li'), { textContent: `${e.title}: allDay=${e.allDay}` })); };
    report();
    target.append(toggle(doc, 'defaultAllDay', false, (c) => { calendar.setOptions({ defaultAllDay: c }); report(); }),
      toggle(doc, 'allDaySlot', true, (c) => calendar.setOptions({ allDaySlot: c })), out);
  },
} satisfies Example;
