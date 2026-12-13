import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A10-F27",
  title: "Server-side expansion mode",
  description: "The backend expands series; the calendar shows the returned occurrences, keeps the scope UX and sends edit intents.",
  expectedBehavior: "Fetching a range shows a loading state; edits are sent as scope, occurrence key and diff.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Class",
      name: "CalendarServerExpansion",
      description: "Loads occurrences per range with a loading flag and stale-response guard.",
      type: "new (fetchRange, onChange?)",
    },
    {
      kind: "Function",
      name: "calendarServerEditIntent",
      description: "Builds the edit intent for the server.",
      type: "(occurrence, scope, diff) => WarCalendarServerEditIntent",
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
