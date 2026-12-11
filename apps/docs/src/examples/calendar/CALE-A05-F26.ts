import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"periodView\": \"agenda\", \"agendaDirection\": \"rtl\"});\ncalendar.mount();";

export default {
  featureId: "CALE-A05-F26",
  title: "Agenda Compact Layout and RTL",
  description: "Mirrors the agenda for right-to-left languages.",
  expectedBehavior: "agendaDirection rtl sets dir on the list.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "agendaDirection",
      description: "auto, ltr or rtl.",
      type: "'auto' | 'ltr' | 'rtl'",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{"periodView": "agenda", "agendaDirection": "rtl"}, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
