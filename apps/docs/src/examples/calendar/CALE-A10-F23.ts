import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A10-F23",
  title: "Floating and all-day recurring events",
  description: "All-day series expand by date and floating series keep their wall time in every zone.",
  expectedBehavior: "All-day expansion has no zone conversion; floating series export without TZID or Z.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarAllDayOccurrences",
      description: "Date-based expansion with DATE exdates.",
      type: "(rrule, startDay, from, to, exdates?) => string[]",
    },
    {
      kind: "Function",
      name: "calendarFloatingOccurrences",
      description: "Wall-clock occurrences flagged isFloating.",
      type: "(series, from, to) => WarCalendarFloatingOccurrence[]",
    },
    {
      kind: "Function",
      name: "calendarFloatingToIcs",
      description: "iCalendar without TZID or Z.",
      type: "(series, allDay?) => string",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: null }, toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, events: sampleEvents() }));

  },
} satisfies Example;
