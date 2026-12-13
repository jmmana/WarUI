import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null, weekNumbers: true });\ncalendar.mount();";

export default {
  featureId: "CALE-A14-F22",
  title: "Locale-Based Week Numbering",
  description: "Week numbering derives from the locale or explicit first day and minimal days.",
  expectedBehavior: "The scheme switches between ISO, US and locale rules.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarWeekNumberFor",
      description: "Scheme-aware week.",
      type: "(isoDate, scheme, locale?, firstDayOfWeek?, minimalDays?) => WarCalendarWeekNumber",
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
