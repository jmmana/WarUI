import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null, businessHours: true });\ncalendar.mount();";

export default {
  featureId: "CALE-A14-F10",
  title: "Non-Working Time Shading",
  description: "Hours outside business time and weekends are shaded.",
  expectedBehavior: "Shaded segments are the complement of the working windows; closed days shade fully.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarNonWorkingSegments",
      description: "Complement of working windows.",
      type: "(windows, dayMinutes?) => WarCalendarMinuteWindow[]",
    },
    {
      kind: "Function",
      name: "calendarIsShadedDay",
      description: "Whole-day shading.",
      type: "(isoDate, windows, shadeWeekends, weekend?) => boolean",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: null, businessHours: true }, toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, events: sampleEvents() }));

  },
} satisfies Example;
