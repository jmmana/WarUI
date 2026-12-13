import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null, weekNumbers: true });\ncalendar.mount();";

export default {
  featureId: "CALE-A14-F21",
  title: "ISO Week Numbers",
  description: "Week numbers follow ISO 8601: Monday start and week 1 contains January 4.",
  expectedBehavior: "Week numbers at year boundaries match ISO, including week 53 and week 1 of the next year.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarIsoWeek",
      description: "ISO week.",
      type: "(isoDate) => WarCalendarWeekNumber",
    },
    {
      kind: "Function",
      name: "calendarWeekNumber",
      description: "Week for a first day and minimal days.",
      type: "(isoDate, firstDay, minimalDays) => WarCalendarWeekNumber",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: null, weekNumbers: true }, toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, events: sampleEvents() }));

  },
} satisfies Example;
