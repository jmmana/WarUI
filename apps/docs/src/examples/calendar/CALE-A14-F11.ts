import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null, hiddenDays: [0, 6] });\ncalendar.mount();";

export default {
  featureId: "CALE-A14-F11",
  title: "Working Days and Hidden Non-Working Days",
  description: "workingDays and hideNonWorkingDays limit the columns of week and work-week views.",
  expectedBehavior: "Hiding non-working days removes their columns while keeping the first-day order.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarVisibleWeekdays",
      description: "Visible columns.",
      type: "(workingDays, hideNonWorking, firstDay) => number[]",
    },
    {
      kind: "Function",
      name: "calendarIsWorkingDay",
      description: "Working-day test.",
      type: "(isoDate, workingDays) => boolean",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ periodView: null, hiddenDays: [0, 6] }, toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, events: sampleEvents() }));

  },
} satisfies Example;
