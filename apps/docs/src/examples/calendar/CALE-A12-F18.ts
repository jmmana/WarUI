import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A12-F18",
  title: "Drag Across Resources",
  description: "Dropping on another resource changes only the dragged instance and reports the old and new resource.",
  expectedBehavior: "Not-editable resources allow time moves only; constraints reject targets.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarResourceDrop",
      description: "Resource change for a drop.",
      type: "(event, from, to, options) => WarCalendarResourceDropResult",
    },
    {
      kind: "Option",
      name: "eventResourceEditable",
      description: "false limits moves to time.",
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
