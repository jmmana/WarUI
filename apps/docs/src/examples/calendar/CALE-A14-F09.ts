import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null, businessHours: true });\ncalendar.mount();";

export default {
  featureId: "CALE-A14-F09",
  title: "Global Business Hours",
  description: "Business hours defined in a business zone are converted to the display zone.",
  expectedBehavior: "Windows shift with the display zone and split at midnight; weekends have none.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarBusinessWindows",
      description: "Windows for a day in the display zone.",
      type: "(hours, isoDate, businessZone, displayZone) => WarCalendarMinuteWindow[]",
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
