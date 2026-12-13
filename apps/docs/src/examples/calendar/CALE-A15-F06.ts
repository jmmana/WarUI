import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A15-F06",
  title: "Weighted Capacity Consumption",
  description: "Events consume a configurable load so one event can fill several capacity units.",
  expectedBehavior: "A weighted event counts by its load field.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarResourceLoad",
      description: "Weighted load with the weighted flag.",
      type: "(events, resourceId, capacity, start, end, true) => WarCalendarResourceLoad",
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
