import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { events: [{ id: 'a', title: 'Alpha', start: '2026-03-12T09:00', end: '2026-03-12T10:00', extendedProps: { status: 'tentative' } }] });\ncalendar.mount();";

export default {
  featureId: "CALE-A11-F10",
  title: "Tentative Event Display",
  description: "Tentative events use a dashed border, not colour alone.",
  expectedBehavior: "extendedProps.status tentative adds data-status.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "extendedProps.status",
      description: "tentative or cancelled.",
      type: "string",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ events: [{ id: 'a', title: 'Alpha', start: '2026-03-12T09:00', end: '2026-03-12T10:00', extendedProps: { status: 'tentative' } }] }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
