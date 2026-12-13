import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A14-F18",
  title: "Special-Day Overrides",
  description: "Special days replace, close or open the working hours of a date, optionally per resource.",
  expectedBehavior: "A special day overrides the regular hours for that date only.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarApplySpecialDays",
      description: "Override windows for a date.",
      type: "(windows, specialDays, isoDate, resourceId?) => WarCalendarMinuteWindow[]",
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
