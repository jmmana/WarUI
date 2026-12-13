import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A14-F02",
  title: "Display Time Zone",
  description: "The calendar renders instants in an IANA display zone independent of the browser.",
  expectedBehavior: "Switching the zone moves events to the right wall-clock slot; the axis header names the zone and offset.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarInstantToWall",
      description: "Wall clock of an instant in a zone.",
      type: "(instant, timeZone) => string",
    },
    {
      kind: "Function",
      name: "calendarZoneAxisLabel",
      description: "Axis aria-label.",
      type: "(timeZone, instant) => string",
    },
    {
      kind: "Function",
      name: "calendarSetDisplayZone",
      description: "Validated zone change.",
      type: "(previous, next) => { zone, changed, warning? }",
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
