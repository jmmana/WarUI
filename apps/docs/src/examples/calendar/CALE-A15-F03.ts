import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A15-F03",
  title: "Visual Conflict Indicators",
  description: "Conflicting events get a style class and a tooltip listing the other events.",
  expectedBehavior: "Only events in a conflict are flagged.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarConflictIndicators",
      description: "Indicator data per event.",
      type: "(events, style?, scope?) => Map<string, WarCalendarConflictIndicator>",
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
