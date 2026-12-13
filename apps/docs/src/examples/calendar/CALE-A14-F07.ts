import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A14-F07",
  title: "DST Spring-Forward Gap Handling",
  description: "Nonexistent wall times are shifted or rejected and the transition day is marked.",
  expectedBehavior: "A time inside the gap is moved to the next valid time or rejected with a message.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarResolveDstGap",
      description: "Gap resolution by policy.",
      type: "(wall, timeZone, policy?) => WarCalendarGapResolution",
    },
    {
      kind: "Function",
      name: "calendarDstTransition",
      description: "Transition marker for a day.",
      type: "(isoDate, timeZone) => WarCalendarDstTransition | null",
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
