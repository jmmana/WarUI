import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"view\": \"week\", \"timeZone\": \"Asia/Tokyo\"});\ncalendar.mount();";

export default {
  featureId: "CALE-A03-F23",
  title: "Time Zone and DST-Correct Time Axis",
  description: "The grid shows the wall clock of any IANA zone.",
  expectedBehavior: "With timeZone Asia/Tokyo an event at 23:30Z lands on the next Tokyo day; DST days measure 23 or 25 hours.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "timeZone",
      description: "local, UTC or an IANA zone.",
      type: "string",
    },
    {
      kind: "Function",
      name: "calendarDayHoursInZone",
      description: "Hours in a wall-clock day of a zone.",
      type: "(isoDate, timeZone) => number",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{"view": "week", "timeZone": "Asia/Tokyo"}, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
