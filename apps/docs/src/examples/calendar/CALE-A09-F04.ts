import type { Example } from '../../lib/examples.js';
import { WarCalendar, type WarCalendarEventInput } from '@warlockcode/warui';
import { choice, mountCalendar, toggle } from '../../lib/calendar-demo.js';

const source = `new WarCalendar(host, { view: 'day', defaultTimedEventDuration: '00:45', forceEventDuration: true, events: [{ start: '2025-03-10T09:00' }] });`;

export default {
  featureId: "CALE-A09-F04",
  title: "Missing end and default durations",
  description: "Events without an end get a default duration; forceEventDuration writes the computed end into the event.",
  expectedBehavior: "Changing the duration resizes the rendered blocks. With forceEventDuration off EventApi.end is null; with it on, end holds the computed value.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Option", name: "defaultTimedEventDuration", type: "number | string", description: "Milliseconds or HH:MM." },
    { kind: "Option", name: "defaultAllDayEventDuration", type: "number", description: "Days." },
    { kind: "Option", name: "forceEventDuration", type: "boolean", description: "Materializes the end." },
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
    const events: WarCalendarEventInput[] = [{ id: 'a', title: 'No end A', start: `${day}T09:00` }, { id: 'b', title: 'No end B', start: `${day}T11:00` }, { id: 'c', title: 'All day', start: day }];
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'day', events }));
    const out = doc.createElement('p');
    const report = () => { out.textContent = `end of the first event: ${calendar.getEventById('a')?.endStr || 'null'}`; };
    report();
    target.append(choice(doc, 'default duration', ['00:30', '01:00', '02:00'], '01:00', (v) => { calendar.setOptions({ defaultTimedEventDuration: v }); report(); }),
      toggle(doc, 'forceEventDuration', false, (c) => { calendar.setOptions({ forceEventDuration: c }); report(); }), out);
  },
} satisfies Example;
