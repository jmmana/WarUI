import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A12-F22",
  title: "Drag Events Out of the Calendar",
  description: "Dragging an event onto an accepting outside target fires eventDragOut; removal needs confirmation and the JSON payload can be offered to native targets.",
  expectedBehavior: "Dropping outside any target reverts.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarDragOut",
      description: "Outcome of dropping an event outside.",
      type: "(event, target, options) => WarCalendarDragOutResult",
    },
    {
      kind: "Option",
      name: "dragOutData",
      description: "Puts a JSON payload on the DataTransfer.",
      type: "boolean",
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
