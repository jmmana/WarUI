import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A14-F26",
  title: "Time Zone-Safe Data Round-Trip",
  description: "Events serialize to UTC, offset or wall formats and parse back to the same instant.",
  expectedBehavior: "All-day events stay dates; instants survive serialize then parse.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarSerializeInstant",
      description: "Serialize an instant.",
      type: "(instant, timeZone, format, allDay?) => string",
    },
    {
      kind: "Function",
      name: "calendarParseInstant",
      description: "Parse text.",
      type: "(text, timeZone) => Date | null",
    },
    {
      kind: "Function",
      name: "calendarRoundTrips",
      description: "Round-trip check.",
      type: "(instant, timeZone, format) => boolean",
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
