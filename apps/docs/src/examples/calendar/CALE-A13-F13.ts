import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A13-F13",
  title: "Delete Recurring Occurrence or Series",
  description: "Deleting a recurring event applies a scope: this adds an exception, following ends the series before it, all removes the series.",
  expectedBehavior: "The payload includes the scope and the affected dates.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarRecurringDelete",
      description: "Scoped delete.",
      type: "(series, originalStart, scope, occurrences?) => WarCalendarRecurringDelete",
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
