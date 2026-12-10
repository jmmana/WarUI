import type { Example } from '../../lib/examples.js';
import { WarCalendar, type WarCalendarEventInput } from '@warlockcode/warui';
import { mountCalendar, toggle } from '../../lib/calendar-demo.js';

const source = `new WarCalendar(host, { events: rows, eventDataTransform: (r) => ({ id: r.uuid, title: r.name, start: r.begins, end: r.finishes }) });`;

export default {
  featureId: "CALE-A09-F06",
  title: "Extended props and data transform",
  description: "Unknown fields are collected into extendedProps; eventDataTransform maps any backend shape.",
  expectedBehavior: "With the transform off the backend rows are dropped and the count is 0. With it on they render and show the room in the title.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "extendedProps", type: "Record<string, unknown>", description: "Unknown input fields." },
    { kind: "Option", name: "eventDataTransform", type: "(raw) => EventInput | null", description: "Maps backend rows into the schema." },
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
    const rows = [{ uuid: 'r1', name: 'Workshop', begins: `${day}T10:00`, finishes: `${day}T11:30`, room: 'B-12' }, { uuid: 'r2', name: 'Sync', begins: `${day}T13:00`, finishes: `${day}T13:30`, room: 'A-01' }] as WarCalendarEventInput[];
    const transform = (raw: WarCalendarEventInput): WarCalendarEventInput => ({ id: raw['uuid'] as string, title: `${String(raw['name'])} (${String(raw['room'])})`, start: raw['begins'] as string, end: raw['finishes'] as string });
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'day', events: rows }));
    const out = doc.createElement('p');
    const report = () => { out.textContent = `rendered events: ${calendar.getEvents().length}`; };
    report();
    target.append(toggle(doc, 'eventDataTransform', false, (c) => { calendar.setOptions({ eventDataTransform: c ? transform : null }); report(); }), out);
  },
} satisfies Example;
