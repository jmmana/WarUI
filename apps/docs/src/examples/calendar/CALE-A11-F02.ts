import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { view: 'week', eventTimeFormat: { hour: '2-digit', minute: '2-digit', hour12: false } });\ncalendar.mount();";

export default {
  featureId: "CALE-A11-F02",
  title: "Event Time and Title Formatting",
  description: "Intl options control the time inside events.",
  expectedBehavior: "24-hour time with eventTimeFormat.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "eventTimeFormat",
      description: "Intl options for event time.",
      type: "Intl.DateTimeFormatOptions | null",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ view: 'week', eventTimeFormat: { hour: '2-digit', minute: '2-digit', hour12: false } }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
