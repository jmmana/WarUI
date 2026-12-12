import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A14-F19",
  title: "Named Working Calendars with Inheritance",
  description: "Resources reference named calendars that inherit weekly hours from a parent.",
  expectedBehavior: "A missing weekday inherits; an empty list closes the day; cycles are reported.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarCalendarWindows",
      description: "Inherited windows for a weekday.",
      type: "(calendars, calendarId, weekday) => { windows, chain, cycle }",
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
