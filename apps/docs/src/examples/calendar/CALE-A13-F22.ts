import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A13-F22",
  title: "Async Validation and Conflict Detection",
  description: "Async rules and an overlap policy decide whether the event can be saved; stale results are discarded.",
  expectedBehavior: "warn needs acknowledgement, block prevents saving.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Class",
      name: "CalendarAsyncValidator",
      description: "Runs async rules with stale protection.",
      type: "new (rules, overlap?)",
    },
    {
      kind: "Option",
      name: "overlapPolicy",
      description: "allow, warn or block.",
      type: "WarCalendarOverlapPolicy",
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
