import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A12-F17",
  title: "Auto-Scroll at Viewport Edges",
  description: "While dragging near an edge the container scrolls, faster the deeper the pointer is, up to a cap.",
  expectedBehavior: "Scrolling only runs during a drag and stops at the content bounds.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarAutoScrollSpeed",
      description: "Speed for a depth inside the edge zone.",
      type: "(distance, edge, maxSpeed) => number",
    },
    {
      kind: "Function",
      name: "calendarAutoScrollDelta",
      description: "Clamped scroll delta for a pointer position.",
      type: "(pointer, rect, scroll, options) => number",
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
