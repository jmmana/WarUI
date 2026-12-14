import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A12-F23",
  title: "Cross-Calendar Drag",
  description: "Calendars sharing a dragGroup exchange events; the target validates and the move is one undoable unit.",
  expectedBehavior: "Copy mode leaves the source unchanged.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarCrossDrop",
      description: "Moves or copies between calendars.",
      type: "(input) => undo | null",
    },
    {
      kind: "Option",
      name: "dragGroup",
      description: "Calendars with the same group exchange events.",
      type: "string | null",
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
