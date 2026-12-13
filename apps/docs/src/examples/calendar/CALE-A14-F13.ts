import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null, businessHours: true });\ncalendar.mount();";

export default {
  featureId: "CALE-A14-F13",
  title: "Constrain Interactions to Working Time",
  description: "Drag, resize and create can be limited to working windows.",
  expectedBehavior: "Drops outside working time are rejected with a validation message or snapped into the nearest window.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarConstrainToWorking",
      description: "Interval check.",
      type: "(windows, startMinute, endMinute, enabled?) => WarCalendarConstraintResult",
    },
    {
      kind: "Function",
      name: "calendarSnapIntoWorking",
      description: "Snap into a window.",
      type: "(windows, startMinute, duration) => number | null",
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
