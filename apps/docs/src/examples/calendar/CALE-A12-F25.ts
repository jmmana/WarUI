import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A12-F25",
  title: "Recurring Event Drag Scope",
  description: "Dragging a recurring occurrence applies a scope: this adds an exception and an override, following splits the series.",
  expectedBehavior: "Cancelling the prompt changes nothing.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarRecurringDrag",
      description: "Scoped drag of one occurrence.",
      type: "(series, originalStart, scope, deltaMs) => WarCalendarRecurringDragResult | null",
    },
    {
      kind: "Property",
      name: "exceptionDates",
      description: "Dates excluded by the this scope.",
      type: "Date[]",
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
