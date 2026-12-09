import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { eventLog, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = `calendar.on('eventclick', ({ event }) => console.log(event.title));`;

export default {
  featureId: "CALE-A02-F10",
  title: "Single-day events in cells",
  description: "Each single-day event renders as a focusable chip inside its day cell, in start order.",
  expectedBehavior: "Events appear in the cell of their day with the time and title. Clicking a chip logs the event.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "events", type: "EventInput[]", description: "Events shown in the cells." },
    { kind: "Event", name: "eventclick", type: "{ event, element }", description: "Fires when a chip is activated." },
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
    const log = eventLog(doc);
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { events: sampleEvents().filter((e) => typeof e.start === 'string' && e.start.includes('T')) }));
    calendar.on('eventclick', ({ event }) => log.write(`clicked ${event.title} (${event.startStr})`));
    target.append(log.element);
  },
} satisfies Example;
