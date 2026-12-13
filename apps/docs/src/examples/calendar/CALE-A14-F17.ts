import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A14-F17",
  title: "Holiday Calendar",
  description: "Holidays are labelled and can count as non-working days.",
  expectedBehavior: "Holiday names appear on the day cell; public holidays remove the working windows.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarHolidaysOn",
      description: "Holidays on a date.",
      type: "(holidays, isoDate) => WarCalendarHoliday[]",
    },
    {
      kind: "Function",
      name: "calendarHolidayWindows",
      description: "Working windows after holidays.",
      type: "(windows, holidays, isoDate, treatAsNonWorking?, types?) => WarCalendarMinuteWindow[]",
    },
    {
      kind: "Function",
      name: "calendarHolidayLabel",
      description: "Day cell label.",
      type: "(holidays, isoDate) => string",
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
