import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { periodView: null });\ncalendar.mount();";

export default {
  featureId: "CALE-A14-F04",
  title: "Floating Times",
  description: "Floating events keep their wall-clock time in every display zone and show an indicator.",
  expectedBehavior: "The wall time stays the same when the display zone changes; the instant is resolved per viewer.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarFloatingView",
      description: "Wall time and indicator.",
      type: "(wall) => WarCalendarFloatingView",
    },
    {
      kind: "Function",
      name: "calendarFloatingInstant",
      description: "Instant in the viewer zone.",
      type: "(wall, viewerZone) => Date | null",
    },
    {
      kind: "Function",
      name: "calendarWallToInstants",
      description: "All instants for a wall time.",
      type: "(wall, timeZone) => Date[]",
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
