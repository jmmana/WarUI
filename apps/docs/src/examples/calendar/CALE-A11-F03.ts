import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), {\"view\": \"month\"});\ncalendar.mount();";

export default {
  featureId: "CALE-A11-F03",
  title: "All-day vs Timed Event Styling",
  description: "All-day events render as bars, timed events as chips or blocks.",
  expectedBehavior: "All-day events carry war-calendar__event--allday.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "allDaySlot",
      description: "Shows the all-day lane in time grids.",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{"view": "month"}, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
