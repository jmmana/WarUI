import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null, firstDayOfWeek: 1 });\ncalendar.mount();";

export default {
  featureId: "CALE-A14-F01",
  title: "First Day of the Week",
  description: "firstDayOfWeek overrides the locale default; out-of-range values fall back with a warning.",
  expectedBehavior: "Changing firstDayOfWeek reorders the column headers and the visible range starts on that weekday.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarResolveWeekStart",
      description: "Option or locale default.",
      type: "(locale, firstDayOfWeek?) => WarCalendarWeekStartResult",
    },
    {
      kind: "Function",
      name: "calendarWeekdayOrder",
      description: "Column order.",
      type: "(firstDay) => number[]",
    },
    {
      kind: "Function",
      name: "calendarWeekRange",
      description: "Visible week range.",
      type: "(date, firstDay) => { start, end }",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: null, firstDayOfWeek: 1 }, toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, events: sampleEvents() }));

  },
} satisfies Example;
