import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { cancelledEvents: 'strike', events: [{ id: 'c', title: 'Cancelled', start: '2026-03-12T09:00', extendedProps: { status: 'cancelled' } }] });\ncalendar.mount();";

export default {
  featureId: "CALE-A11-F11",
  title: "Cancelled Event Display",
  description: "Strikethrough and muted, or hidden.",
  expectedBehavior: "cancelledEvents hide removes them.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "cancelledEvents",
      description: "strike, hide or show.",
      type: "'strike' | 'hide' | 'show'",
    },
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ cancelledEvents: 'strike', events: [{ id: 'c', title: 'Cancelled', start: '2026-03-12T09:00', extendedProps: { status: 'cancelled' } }] }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
