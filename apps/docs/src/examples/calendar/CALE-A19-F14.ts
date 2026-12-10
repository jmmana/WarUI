import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "new WarCalendar(host, { eventClassNames: (e) => (e.extendedProps.urgent ? 'urgent' : null) });";

export default {
  featureId: "CALE-A19-F14",
  title: "Per-event style overrides",
  description: "eventClassNames and eventStyle add classes and inline style per event.",
  expectedBehavior: "Events flagged urgent get a class and a dashed look.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "eventClassNames / eventStyle", type: "(event) => ...", description: "Per-event class names and styles." },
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
    const events = sampleEvents().map((e, i) => ({ ...e, extendedProps: { urgent: i % 2 === 0 } }));
    mountCalendar(doc, target, (host) => new WarCalendar(host, { events, eventClassNames: (e) => (e.extendedProps.urgent ? ['urgent'] : null), eventStyle: (e) => (e.extendedProps.urgent ? { 'border-style': 'dashed', 'font-weight': '600' } : null) }));
  },
} satisfies Example;
