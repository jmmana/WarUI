import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null, validRange: { start: '2026-01-01', end: '2026-12-31' } });\ncalendar.mount();";

export default {
  featureId: "CALE-A14-F14",
  title: "Min and Max Date Range",
  description: "minDate and maxDate bound navigation and disable the edge buttons.",
  expectedBehavior: "Navigating outside the range clamps to the bound and reports a blocked navigation.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarGotoDate",
      description: "Clamped gotoDate.",
      type: "(target, minDate?, maxDate?) => WarCalendarNavigationResult",
    },
    {
      kind: "Function",
      name: "calendarNavEnabled",
      description: "Prev/next enabled state.",
      type: "(visibleStart, visibleEnd, minDate?, maxDate?) => { prev, next }",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: null, validRange: { start: '2026-01-01', end: '2026-12-31' } }, toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, events: sampleEvents() }));

  },
} satisfies Example;
