import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"periodView\": \"year\"});\ncalendar.mount();";

export default {
  featureId: "CALE-A04-F05",
  title: "Drill-Down from Year to Day",
  description: "Activating a day in the year view opens the day view.",
  expectedBehavior: "Click or press Enter on a day: the calendar switches to the day view of that date.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "periodView",
      description: "Shows the year, quarter or agenda view instead of the month/week/day grid.",
      type: "'year' | 'quarter' | 'agenda' | null",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{"periodView": "year"}, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
