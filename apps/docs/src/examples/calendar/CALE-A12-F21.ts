import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A12-F21",
  title: "Drop External Items into the Calendar",
  description: "External elements dropped on the calendar fire drop, then eventReceive with revert, and are filtered by dropAccept.",
  expectedBehavior: "eventData can be an object or a function; without it drop still fires but no event is created.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarExternalDrop",
      description: "Handles an external drop.",
      type: "(element, date, options) => WarCalendarExternalDropResult",
    },
    {
      kind: "Function",
      name: "calendarDropAccepts",
      description: "Selector or function filter.",
      type: "(element, accept) => boolean",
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
