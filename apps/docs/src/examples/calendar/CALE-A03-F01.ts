import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = `new WarCalendar(host, { view: 'week', events });`;

export default {
  featureId: "CALE-A03-F01",
  title: "Basic week time-grid view",
  description: "The week view shows seven day columns over a time axis with timed events placed by start and duration.",
  expectedBehavior: "Events sit in the column of their day at the slot of their start time, with height proportional to the duration.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Option", name: "view", type: "'week'", description: "Seven day columns." },
    { kind: "Option", name: "events", type: "EventInput[]", description: "Timed events are positioned in the grid." },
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
    mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'week', events: sampleEvents(), initialScrollTime: '08:00' }));
  },
} satisfies Example;
