import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A11-F26",
  title: "High-volume event rendering performance",
  description: "Events render in batches and a virtual window keeps only the visible ones in the DOM.",
  expectedBehavior: "A completion report gives the duration and the rendered count.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarVirtualWindow",
      description: "Events intersecting the visible range plus a buffer.",
      type: "(events, range, buffer?) => EventApi[]",
    },
    {
      kind: "Function",
      name: "calendarRenderInBatches",
      description: "Batched rendering with a completion report.",
      type: "(items, options) => Promise<WarCalendarRenderReport>",
    },
    {
      kind: "Option",
      name: "layoutBatchSize",
      description: "Items per batch.",
      type: "number",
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
