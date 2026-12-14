import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A15-F01",
  title: "Per-Resource Overlap Detection",
  description: "Overlapping events are detected per resource, or across all events.",
  expectedBehavior: "Only events sharing a resource conflict; touching events do not.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarFindConflicts",
      description: "Overlapping event pairs.",
      type: "(events, scope?) => WarCalendarConflictPair[]",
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
