import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A12-F24",
  title: "Multi-Select Group Drag and Resize",
  description: "Selected events move or resize by the same delta; eventsDrop fires once with one revert, in all-or-nothing or partial mode.",
  expectedBehavior: "One violation rejects the group in all mode; partial mode reports the rejected members.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarGroupDrop",
      description: "Group move or end-resize.",
      type: "(events, deltaMs, options, resize?) => WarCalendarGroupDropResult",
    },
    {
      kind: "Event",
      name: "eventsDrop",
      description: "Fires once with all changes and one revert.",
      type: "WarCalendarGroupChange[]",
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
