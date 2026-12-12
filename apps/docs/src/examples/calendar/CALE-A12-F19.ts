import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A12-F19",
  title: "All-Day to Timed Conversion",
  description: "Dropping between the all-day row and the time grid converts the event and reports allDayChanged.",
  expectedBehavior: "Timed gets the default duration; all-day spans the start day or the kept duration.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarConvertAllDay",
      description: "Converted shape of a drop.",
      type: "(event, drop, options) => WarCalendarAllDayConversion",
    },
    {
      kind: "Option",
      name: "allDayMaintainDuration",
      description: "Keeps the duration when converting.",
      type: "boolean",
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
