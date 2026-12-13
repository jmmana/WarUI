import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A11-F14",
  title: "Overnight and multi-day timed events in time grids",
  description: "A timed event crossing midnight yields one segment per day and shows its real start and end.",
  expectedBehavior: "22:00 to 06:00 gives 22:00-24:00 and 00:00-06:00 segments.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarSplitOvernight",
      description: "Segments per day for a timed event.",
      type: "(start, end, nextDayThreshold?) => WarCalendarOvernightSegment[]",
    },
    {
      kind: "Option",
      name: "nextDayThreshold",
      description: "End times before it stay in the first day.",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: null }, toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, events: sampleEvents() }));

  },
} satisfies Example;
