import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A12-F13",
  title: "Read-Only Slots and Overlap Rules",
  description: "Blocked ranges and overlap rules decide whether a drop is valid.",
  expectedBehavior: "No drop may overlap a blocked range; eventOverlap=false forbids overlap; a function can decide per pair.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarCheckOverlap",
      description: "Checks a target range.",
      type: "(moving, range, others, rules) => result",
    },
    {
      kind: "Option",
      name: "eventOverlap",
      description: "false forbids overlap.",
      type: "boolean",
    },
    {
      kind: "Option",
      name: "blockedRanges",
      description: "Ranges nothing can be dropped on.",
      type: "{ start, end }[]",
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
