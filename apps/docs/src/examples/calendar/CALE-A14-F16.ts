import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A14-F16",
  title: "Blackout Periods with Reasons",
  description: "Blackout periods block scheduling, optionally per resource, and carry a reason.",
  expectedBehavior: "Overlapping a blackout is rejected and the reason is shown.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarBlackoutsAt",
      description: "Blackouts at an instant.",
      type: "(blackouts, instant, resourceId?) => WarCalendarBlackout[]",
    },
    {
      kind: "Function",
      name: "calendarIsBlackout",
      description: "Overlap check with reasons.",
      type: "(blackouts, start, end, resourceId?) => { blocked, reasons }",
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
