import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A15-F04",
  title: "Rejection Feedback Messages",
  description: "Rejected changes show a customizable message as a toast or inline text.",
  expectedBehavior: "Each rejection reason has a default message, overridable per reason.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarRejectionFeedback",
      description: "Message, mode and duration.",
      type: "(reason, options?) => WarCalendarRejectionFeedback",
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
