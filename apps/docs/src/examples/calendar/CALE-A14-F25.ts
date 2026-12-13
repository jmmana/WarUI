import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null, businessHours: true });\ncalendar.mount();";

export default {
  featureId: "CALE-A14-F25",
  title: "Availability Query API",
  description: "Query working time, add working durations and find the next free slots.",
  expectedBehavior: "Queries respect breaks, holidays and busy intervals.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarIsWorkingTime",
      description: "Working-time test.",
      type: "(provider, wall) => boolean",
    },
    {
      kind: "Function",
      name: "calendarAddWorkingDuration",
      description: "Add working minutes.",
      type: "(provider, wall, minutes) => string | null",
    },
    {
      kind: "Function",
      name: "calendarNextAvailableSlots",
      description: "Next free slots.",
      type: "(provider, from, duration, count, busy?, step?) => { start, end }[]",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: null, businessHours: true }, toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, events: sampleEvents() }));

  },
} satisfies Example;
