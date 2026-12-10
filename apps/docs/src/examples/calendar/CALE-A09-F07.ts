import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { choice, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = `const mine = calendar.getEvents().filter((e) => e.resourceIds.includes('room-a'));`;

export default {
  featureId: "CALE-A09-F07",
  title: "Resource assignment via resourceIds",
  description: "Events carry resourceIds; the host filters the calendar by resource with the public API.",
  expectedBehavior: "Choosing a resource shows only its events. The ids are normalized to strings on every event.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "resourceIds", type: "(string | number)[]", description: "Resources an event belongs to." },
    { kind: "Method", name: "getEvents()", type: "EventApi[]", description: "Each result lists resourceIds." },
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
    const all = sampleEvents().map((e, i) => ({ ...e, resourceIds: [i % 2 === 0 ? 'room-a' : 'room-b'] }));
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { events: all }));
    target.append(choice(doc, 'resource', ['all', 'room-a', 'room-b'], 'all', (v) => {
      calendar.setOptions({ events: v === 'all' ? all : all.filter((e) => e.resourceIds.includes(v)) });
    }));
  },
} satisfies Example;
