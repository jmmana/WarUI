import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"periodView\": \"agenda\", \"locale\": \"en-US\", \"agendaHour12\": false});\ncalendar.mount();";

export default {
  featureId: "CALE-A05-F16",
  title: "Agenda Locale and Time Format",
  description: "Locale-aware headers and a 12/24-hour switch.",
  expectedBehavior: "Times follow agendaHour12 (true, false or null for the locale default).",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "agendaHour12",
      description: "Forces 12-hour or 24-hour times.",
      type: "boolean | null",
    },
    {
      kind: "Option",
      name: "locale",
      description: "BCP 47 tag for headers and times.",
      type: "string | null",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{"periodView": "agenda", "locale": "en-US", "agendaHour12": false}, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
