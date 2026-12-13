import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A12-F09",
  title: "Touch Long-Press Threshold",
  description: "A touch drag starts only after the long-press delay without moving beyond the tolerance, then page scroll is suppressed.",
  expectedBehavior: "Short presses never drag; moving too far during the hold aborts.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Class",
      name: "CalendarLongPress",
      description: "Long-press gate for touch drags.",
      type: "new (options, vibrate?)",
    },
    {
      kind: "Option",
      name: "longPressDelay",
      description: "Hold time in ms.",
      type: "number",
    },
    {
      kind: "Option",
      name: "touchDragTolerance",
      description: "Pixels allowed during the hold.",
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
