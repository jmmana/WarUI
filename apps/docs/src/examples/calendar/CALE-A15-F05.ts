import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A15-F05",
  title: "Resource Capacity Limits",
  description: "A resource can host several concurrent events up to its capacity.",
  expectedBehavior: "Load is computed by a sweep; exceeding capacity reports where it happens.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarResourceLoad",
      description: "Peak load and capacity state.",
      type: "(events, resourceId, capacity, start, end, weighted?) => WarCalendarResourceLoad",
    },
    {
      kind: "Function",
      name: "calendarFitsCapacity",
      description: "Capacity check for a proposal.",
      type: "(events, proposed, capacity, weighted?) => boolean",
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
