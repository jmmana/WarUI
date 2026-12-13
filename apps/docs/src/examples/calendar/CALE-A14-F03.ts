import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A14-F03",
  title: "Event Time Zone vs Display Time Zone",
  description: "Events keep their own start and end zones while the calendar renders them in the display zone.",
  expectedBehavior: "Events render at the display wall time with a secondary original-zone label when the zones differ.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarEventZoneView",
      description: "Display wall times, real duration and original label.",
      type: "(event, displayZone, defaultEventZone?) => WarCalendarEventZoneView",
    },
    {
      kind: "Function",
      name: "calendarEventZoneAria",
      description: "Accessible time text.",
      type: "(view) => string",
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
