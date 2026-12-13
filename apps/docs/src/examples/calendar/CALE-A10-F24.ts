import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A10-F24",
  title: "UNTIL and WKST semantics across zones",
  description: "UNTIL must be UTC with a TZID and local for floating series; strict mode refuses a mismatch and lenient mode converts it with a warning.",
  expectedBehavior: "A local UNTIL on a zoned series is normalised to UTC and reported.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarNormalizeUntil",
      description: "Normalises UNTIL for a zone; strict returns E_UNTIL_FORM.",
      type: "(rrule, { timeZone, mode: 'strict' | 'lenient' }) => WarCalendarUntilResult",
    },
    {
      kind: "Rule part",
      name: "WKST",
      description: "Changes biweekly weekly instances as RFC 5545 defines.",
      type: "MO..SU",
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
