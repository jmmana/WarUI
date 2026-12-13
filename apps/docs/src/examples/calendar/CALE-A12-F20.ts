import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A12-F20",
  title: "Drag Across Date Ranges and Views",
  description: "Holding a drag in an edge zone navigates repeatedly; dropping on the mini calendar keeps time and duration.",
  expectedBehavior: "Navigation repeats at the delay interval while the drag stays in the zone.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Class",
      name: "CalendarDragNavigator",
      description: "Repeating zone navigation.",
      type: "new (delay)",
    },
    {
      kind: "Function",
      name: "calendarDragNavigateZone",
      description: "Edge zone of a pointer.",
      type: "(x, rect, size, rtl?) => prev | next | null",
    },
    {
      kind: "Function",
      name: "calendarMiniDrop",
      description: "Drop on a mini-calendar day.",
      type: "(event, day) => { start, end }",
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
