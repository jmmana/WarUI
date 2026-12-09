import type { Example } from '../../lib/examples.js';
import { WarCalendar, type WarCalendarEventInput } from '@warlockcode/warui';
import { choice, jsonEditor, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = `const calendar = new WarCalendar(host, { events: [{ id: 1, title: 'Standup', start: '2025-03-10T09:00', end: '2025-03-10T09:30' }] });
calendar.mount();
console.log(calendar.getEvents());`;

export default {
  featureId: "CALE-A09-F01",
  title: "Static event array with core schema",
  description: "Events passed inline through the events option are normalized into one canonical schema.",
  expectedBehavior: "Editing the JSON and pressing Apply replaces the rendered events in place. Invalid JSON shows a message and leaves the previous render intact.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "events", type: "EventInput[]", description: "Inline events: id, title, start, end." },
    { kind: "Method", name: "getEvents()", type: "EventApi[]", description: "Normalized events overlapping the visible range." },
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'week', events: sampleEvents() }));
    const count = doc.createElement('p');
    const update = () => { count.textContent = `getEvents(): ${calendar.getEvents().length}`; };
    update();
    target.append(choice(doc, 'view', ['month', 'week', 'day'], 'week', (v) => { calendar.setOptions({ view: v as 'month' | 'week' | 'day' }); update(); }),
      jsonEditor(doc, 'Events JSON', sampleEvents(), (parsed) => {
        if (!Array.isArray(parsed)) throw new Error('expected an array');
        calendar.setOptions({ events: parsed as WarCalendarEventInput[] });
        update();
      }), count);
  },
} satisfies Example;
