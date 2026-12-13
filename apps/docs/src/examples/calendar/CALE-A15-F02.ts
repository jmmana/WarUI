import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A15-F02",
  title: "Double-Booking Prevention on Create, Drag and Resize",
  description: "Changes that overlap another event of the same resource are rejected and reverted.",
  expectedBehavior: "A rejected change reverts; a resource mode can allow overlaps.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarCheckChange",
      description: "Validate a proposed change.",
      type: "(events, proposed, globalMode?, resourceModes?) => WarCalendarChangeCheck",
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
